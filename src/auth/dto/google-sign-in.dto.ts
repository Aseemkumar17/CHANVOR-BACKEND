import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsString, IsNotEmpty } from 'class-validator';
import { trimText } from '../../common/dto-transforms.js';

export class GoogleSignInDto {
  @ApiProperty({ type: String, description: 'Google ID token' })
  @Transform(trimText)
  @IsString()
  @IsNotEmpty()
  declare credential: string;
}
