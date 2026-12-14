import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
  IsString,
  IsNotEmpty,
  MaxLength,
  IsNumber,
  Min,
  ValidateIf,
  IsArray,
  IsMongoId,
} from 'class-validator';
import { trimText, trimTextArray } from '../../common/dto-transforms.js';

export class CreateProductDto {
  @ApiProperty({ type: String, minLength: 1, maxLength: 2048 })
  @Transform(trimText)
  @IsString()
  @IsNotEmpty()
  @MaxLength(2048)
  declare title: string;

  @ApiProperty({ type: Number, minimum: 0 })
  @IsNumber()
  @Min(0)
  declare price: number;

  @ApiPropertyOptional({ type: String, example: '507f1f77bcf86cd799439011' })
  @ValidateIf((_, value) => value !== undefined)
  @IsMongoId()
  declare category_id?: string;

  @ApiPropertyOptional({ type: String, maxLength: 10000 })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(trimText)
  @IsString()
  @MaxLength(10000)
  declare description?: string;

  @ApiPropertyOptional({ type: String, maxLength: 2048 })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(trimText)
  @IsString()
  @MaxLength(2048)
  declare product_code?: string;

  @ApiPropertyOptional({ type: String, maxLength: 2048 })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(trimText)
  @IsString()
  @MaxLength(2048)
  declare product_video?: string;

  @ApiPropertyOptional({ type: String, maxLength: 2048, example: 'Navy Blue' })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(trimText)
  @IsString()
  @MaxLength(2048)
  declare product_color?: string;

  @ApiPropertyOptional({ type: String, maxLength: 2048 })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(trimText)
  @IsString()
  @MaxLength(2048)
  declare product_type?: string;

  @ApiPropertyOptional({
    type: String,
    maxLength: 2048,
    example: 'Premium Minimal Streetwear',
  })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(trimText)
  @IsString()
  @MaxLength(2048)
  declare product_style?: string;

  @ApiPropertyOptional({ type: String, maxLength: 2048, example: 'Oversized' })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(trimText)
  @IsString()
  @MaxLength(2048)
  declare product_fit?: string;

  @ApiPropertyOptional({ type: String, maxLength: 2048, example: 'CHANVOR' })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(trimText)
  @IsString()
  @MaxLength(2048)
  declare product_brand?: string;

  @ApiPropertyOptional({
    type: 'array',
    items: { type: 'string', minLength: 1, maxLength: 2048 },
    example: ['/uploads/product.png'],
  })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(trimTextArray)
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  @MaxLength(2048, { each: true })
  declare product_image?: string[];

  @ApiPropertyOptional({
    type: 'array',
    items: { type: 'string', minLength: 1, maxLength: 2048 },
    example: ['Premium Minimal Design', 'Relaxed Oversized Fit'],
  })
  @ValidateIf((_, value) => value !== undefined)
  @Transform(trimTextArray)
  @IsArray()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  @MaxLength(2048, { each: true })
  declare product_highlights?: string[];
}
