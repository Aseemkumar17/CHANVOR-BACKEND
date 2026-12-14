import {
  Body,
  Controller,
  Get,
  Header,
  HttpCode,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiBody } from '@nestjs/swagger';
import { AuthService } from './auth.service.js';
import { GoogleSignInDto } from './dto/google-sign-in.dto.js';
import { LoginDto } from './dto/login.dto.js';
import { ProfileDto } from './dto/profile.dto.js';
import { SignupDto } from './dto/signup.dto.js';
import { VerifySignupDto } from './dto/verify-signup.dto.js';
import { AuthGuard } from './guard/auth.guard.js';
import type { AuthenticatedRequest } from './guard/auth.guard.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('signup')
  @HttpCode(202)
  @Header('Cache-Control', 'no-store')
  @ApiBody({ type: SignupDto })
  signup(@Body() body: SignupDto) {
    return this.authService.signup(body.email, body.password);
  }

  @Post('signup/verify')
  @Header('Cache-Control', 'no-store')
  @ApiBody({ type: VerifySignupDto })
  verifySignup(@Body() body: VerifySignupDto) {
    return this.authService.verifySignup(body.email, body.otp);
  }

  @Post('login')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  @ApiBody({ type: LoginDto })
  login(@Body() body: LoginDto) {
    return this.authService.login(body.email, body.password);
  }

  @Post('google')
  @HttpCode(200)
  @Header('Cache-Control', 'no-store')
  @ApiBody({ type: GoogleSignInDto })
  signInWithGoogle(@Body() body: GoogleSignInDto) {
    return this.authService.signInWithGoogle(body.credential);
  }

  @Get('me')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @Header('Cache-Control', 'no-store')
  me(@Req() request: AuthenticatedRequest) {
    return request.user;
  }

  @Patch('profile')
  @UseGuards(AuthGuard)
  @ApiBearerAuth()
  @ApiBody({ type: ProfileDto })
  @Header('Cache-Control', 'no-store')
  completeProfile(
    @Req() request: AuthenticatedRequest,
    @Body() body: ProfileDto,
  ) {
    return this.authService.completeProfile(request.user.id, body);
  }
}
