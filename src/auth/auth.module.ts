import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HelperModule } from '../helper/helper.module.js';
import { User, UserModel } from '../user/schema/user.schema.js';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { AuthGuard } from './guard/auth.guard.js';
import { Session, SessionSchema } from './schema/session.schema.js';
import { SignupOtp, SignupOtpSchema } from './schema/signup-otp.schema.js';

@Module({
  imports: [
    HelperModule,
    MongooseModule.forFeature([
      { name: User.name, schema: UserModel },
      { name: Session.name, schema: SessionSchema },
      { name: SignupOtp.name, schema: SignupOtpSchema },
    ]),
  ],
  controllers: [AuthController],
  providers: [AuthService, AuthGuard],
  exports: [AuthService, AuthGuard],
})
export class AuthModule {}
