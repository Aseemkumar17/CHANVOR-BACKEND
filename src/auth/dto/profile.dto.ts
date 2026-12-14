import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  MaxLength,
  ValidateIf,
  Matches,
  IsDateString,
} from 'class-validator';
import { trimText } from '../../common/dto-transforms.js';

export class ProfileDto {
  @ApiProperty({ type: String, minLength: 1, maxLength: 120 })
  @Transform(trimText)
  @IsString()
  @IsNotEmpty()
  @MaxLength(120)
  declare full_name: string;

  @ApiPropertyOptional({ type: String, minLength: 1, maxLength: 2048 })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(trimText)
  @IsString()
  @IsNotEmpty()
  @MaxLength(2048)
  declare image?: string;

  @ApiPropertyOptional({ type: String, minLength: 1, maxLength: 40 })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(trimText)
  @IsString()
  @IsNotEmpty()
  @MaxLength(40)
  declare gender?: string;

  @ApiPropertyOptional({ type: String, format: 'date' })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(trimText)
  @IsString()
  @Matches(/^\d{4}-\d{2}-\d{2}$/)
  @IsDateString({ strict: true })
  declare dob?: string;
}
