import { PartialType } from '@nestjs/swagger';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  MaxLength,
  ValidateIf,
  IsBoolean,
} from 'class-validator';
import { trimText } from '../common/dto-transforms.js';

export class CreateHeroBannerDto {
  @ApiProperty({
    type: String,
    minLength: 1,
    maxLength: 2048,
    example: 'https://cdn.example.com/hero.mp4',
  })
  @Transform(trimText)
  @IsString()
  @IsNotEmpty()
  @MaxLength(2048)
  declare image_video: string;

  @ApiPropertyOptional({ type: Boolean, default: true })
  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  declare is_active?: boolean;
}

export class UpdateHeroBannerDto extends PartialType(CreateHeroBannerDto, {
  skipNullProperties: false,
}) {}
