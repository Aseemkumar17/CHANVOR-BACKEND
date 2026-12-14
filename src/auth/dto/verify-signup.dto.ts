import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsString, IsEmail, MaxLength, Matches } from 'class-validator';
import { trimEmail } from '../../common/dto-transforms.js';

export class VerifySignupDto {
  @ApiProperty({ type: String, format: 'email', maxLength: 254 })
  @Transform(trimEmail)
  @IsString()
  @IsEmail()
  @MaxLength(254)
  declare email: string;

  @ApiProperty({ type: String, pattern: '^[0-9]{6}$' })
  @IsString()
  @Matches(/^[0-9]{6}$/)
  declare otp: string;
}
