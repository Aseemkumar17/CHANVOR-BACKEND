import {
  createHmac,
  randomInt,
  randomUUID,
  timingSafeEqual,
} from 'node:crypto';
import {
  ConflictException,
  HttpException,
  HttpStatus,
  Injectable,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtError, JwtVerifier, PasswordHasher } from '@nestjs/authentication';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { OAuth2Client } from 'google-auth-library';
import { isObjectIdOrHexString, mongo } from 'mongoose';
import type { Model } from 'mongoose';
import { MailHelper } from '../helper/mail.helper.js';
import { User } from '../user/schema/user.schema.js';
import type { ProfileDto } from './dto/profile.dto.js';
import { Session } from './schema/session.schema.js';
import { SignupOtp } from './schema/signup-otp.schema.js';

const issuer = 'chanvor-backend';
const audience = 'chanvor-api';
const otpLifetimeSeconds = 600;
const resendDelaySeconds = 60;

function userProfile(user: User) {
  return {
    id: String(user._id),
    email: user.email,
    full_name: user.full_name,
    image: user.image,
    dob: user.dob,
    gender: user.gender,
    is_fav: user.is_fav ?? [],
  };
}

@Injectable()
export class AuthService {
  private readonly google = new OAuth2Client();
  private readonly passwords = new PasswordHasher();
  private readonly jwt = new JwtService();

  constructor(
    @InjectModel(User.name) private readonly users: Model<User>,
    @InjectModel(Session.name) private readonly sessions: Model<Session>,
    @InjectModel(SignupOtp.name) private readonly challenges: Model<SignupOtp>,
    private readonly mail: MailHelper,
  ) {}

  async signup(email: string, password: string) {
    const key = this.jwtKey();
    const existing = await this.users
      .exists({ email, password_hash: { $type: 'string' } })
      .exec();
    if (existing) {
      throw new ConflictException('An email/password account already exists.');
    }
    const sendMail = this.mail.createSender();
    const passwordHash = await this.passwords.hash(password);
    const otp = String(randomInt(1_000_000)).padStart(6, '0');
    const otpDigest = this.signupOtpDigest(email, otp, key);
    const now = Date.now();
    await this.challenges
      .updateOne(
        { email, resend_at: { $lte: new Date(now) } },
        {
          $set: {
            password_hash: passwordHash,
            otp_digest: otpDigest,
            attempts_left: 5,
            resend_at: new Date(now + resendDelaySeconds * 1000),
            expires_at: new Date(now + otpLifetimeSeconds * 1000),
          },
        },
        { upsert: true },
      )
      .exec()
      .catch((error: unknown) => {
        if (error instanceof mongo.MongoServerError && error.code === 11000) {
          throw new HttpException(
            'Wait before requesting another OTP.',
            HttpStatus.TOO_MANY_REQUESTS,
          );
        }
        throw error;
      });

    try {
      await sendMail({
        to: email,
        subject: 'Your Chanvor signup code',
        text: `Your Chanvor signup code is ${otp}. It expires in 10 minutes.`,
      });
    } catch {
      await this.challenges.deleteOne({ email, otp_digest: otpDigest }).exec();
      throw new ServiceUnavailableException('Could not send the signup OTP.');
    }
    return { message: 'Signup OTP sent.', expiresIn: otpLifetimeSeconds };
  }

  async verifySignup(email: string, otp: string) {
    const key = this.jwtKey();
    const challenge = await this.challenges
      .findOneAndUpdate(
        { email, expires_at: { $gt: new Date() }, attempts_left: { $gt: 0 } },
        { $inc: { attempts_left: -1 } },
      )
      .exec();
    if (
      !challenge ||
      !timingSafeEqual(
        Buffer.from(challenge.otp_digest, 'hex'),
        Buffer.from(this.signupOtpDigest(email, otp, key), 'hex'),
      )
    ) {
      throw new UnauthorizedException('Invalid or expired signup OTP.');
    }
    const user = await this.users
      .create({
        email,
        password_hash: challenge.password_hash,
      })
      .catch((error: unknown) => {
        if (error instanceof mongo.MongoServerError && error.code === 11000) {
          throw new ConflictException(
            'An email/password account already exists.',
          );
        }
        throw error;
      });
    await this.challenges
      .deleteOne({ email, otp_digest: challenge.otp_digest })
      .exec();
    return this.issueSession(user, key);
  }

  async login(email: string, password: string) {
    const user = await this.users
      .findOne({ email, password_hash: { $type: 'string' } })
      .select('+password_hash')
      .exec();
    const validPassword = await this.passwords.verify(
      password,
      user?.password_hash,
    );
    if (!user || !validPassword) {
      throw new UnauthorizedException('Invalid email or password.');
    }
    return this.issueSession(user, this.jwtKey());
  }

  async signInWithGoogle(credential: string) {
    const clientId = process.env.GOOGLE_CLIENT_ID?.trim();
    if (!clientId) {
      throw new ServiceUnavailableException(
        'Google sign-in is not configured.',
      );
    }

    const key = this.jwtKey();
    const ticket = await this.google
      .verifyIdToken({ idToken: credential, audience: clientId })
      .catch(() => {
        throw new UnauthorizedException('Invalid Google ID token.');
      });
    const profile = ticket.getPayload();
    if (!profile?.sub || !profile.email || profile.email_verified !== true) {
      throw new UnauthorizedException('A verified Google email is required.');
    }

    const user = await this.users
      .findOneAndUpdate(
        { google_sub: profile.sub },
        {
          $set: { email: profile.email },
          $setOnInsert: { full_name: profile.name, image: profile.picture },
        },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
      )
      .orFail()
      .exec();

    return this.issueSession(user, key);
  }

  private async issueSession(user: User, key: Buffer) {
    const sessionId = randomUUID();
    const accessToken = this.jwt.sign(
      { sub: String(user._id), sid: sessionId },
      { secret: key, algorithm: 'HS256', issuer, audience },
    );
    await this.sessions.create({ user_id: user._id, session_id: sessionId });
    return {
      accessToken,
      user: userProfile(user),
    };
  }

  async completeProfile(userId: string, profile: ProfileDto) {
    const user = await this.users
      .findByIdAndUpdate(
        userId,
        { $set: { ...profile, updated_at: new Date().toISOString() } },
        { returnDocument: 'after', runValidators: true },
      )
      .exec();
    if (!user) {
      throw new UnauthorizedException('User is no longer available.');
    }
    return userProfile(user);
  }

  async authenticate(accessToken: string) {
    const verifier = new JwtVerifier({
      key: this.jwtKey(),
      algorithms: ['HS256'],
      issuer,
      audience,
      required: ['sub', 'sid', 'iat'],
    });
    const claims = await verifier
      .verify(accessToken)
      .catch((error: unknown) => {
        if (error instanceof JwtError) {
          throw new UnauthorizedException('Invalid or expired access token.');
        }
        throw error;
      });

    if (
      typeof claims.sub !== 'string' ||
      !isObjectIdOrHexString(claims.sub) ||
      typeof claims.sid !== 'string' ||
      !claims.sid
    ) {
      throw new UnauthorizedException('Invalid access token claims.');
    }

    const session = await this.sessions
      .exists({
        user_id: claims.sub,
        session_id: claims.sid,
      })
      .exec();
    if (!session) {
      throw new UnauthorizedException('Session is no longer active.');
    }

    const user = await this.users.findById(claims.sub).exec();
    if (!user) {
      throw new UnauthorizedException('User is no longer available.');
    }
    return userProfile(user);
  }

  private signupOtpDigest(email: string, otp: string, key: Buffer) {
    return createHmac('sha256', key)
      .update(`signup-otp:${email}:${otp}`)
      .digest('hex');
  }

  private jwtKey() {
    const key = Buffer.from(process.env.JWT_SECRET ?? '');
    if (key.length < 32) {
      throw new ServiceUnavailableException('JWT signing is not configured.');
    }
    return key;
  }
}
