import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean } from 'class-validator';

export class UpdateStatusDto {
  @ApiProperty({ type: Boolean })
  @IsBoolean()
  declare is_active: boolean;
}
