import { ApiProperty } from '@nestjs/swagger';
import { IsString, MaxLength } from 'class-validator';

export class UpdateSlugDto {
  @ApiProperty({ example: 'minh-va-lan', description: 'Tự bỏ dấu, viết thường, thay khoảng trắng bằng "-"' })
  @IsString()
  @MaxLength(100)
  slug!: string;
}
