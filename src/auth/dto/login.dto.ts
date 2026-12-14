import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsString, IsEmail, MaxLength, Length } from 'class-validator';
import { trimEmail } from '../../common/dto-transforms.js';

export class LoginDto {
  @ApiProperty({ type: String, format: 'email', maxLength: 254 })
  @Transform(trimEmail)
  @IsString()
  @IsEmail()
  @MaxLength(254)
  declare email: string;

  @ApiProperty({
    type: String,
    format: 'password',
    minLength: 8,
    maxLength: 128,
  })
  @IsString()
  @Length(8, 128)
  declare password: string;
}
