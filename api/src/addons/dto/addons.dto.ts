import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';

export class CreateAddonCheckoutDto {
  @ApiProperty({ description: 'Id Add-on lấy từ GET /addons' })
  @IsUUID()
  addonId!: string;

  @ApiPropertyOptional({ description: 'Video / màn hình LED cần nâng cấp (bắt buộc với VIDEO_UPGRADE, LED_UPGRADE)' })
  @IsOptional()
  @IsUUID()
  ledScreenId?: string;
}
