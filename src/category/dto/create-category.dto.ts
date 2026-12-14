import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsString, IsNotEmpty } from 'class-validator';
import { trimText } from '../../common/dto-transforms.js';

export class CreateCategoryDto {
  @ApiProperty({ type: String, minLength: 1, example: 'Clothing' })
  @Transform(trimText)
  @IsString()
  @IsNotEmpty()
  declare title: string;

  @ApiProperty({
    type: String,
    minLength: 1,
    example: '/uploads/categories/clothing.jpg',
  })
  @Transform(trimText)
  @IsString()
  @IsNotEmpty()
  declare image: string;
}
