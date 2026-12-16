import { ApiProperty } from '@nestjs/swagger';
import { IsUUID } from 'class-validator';

export class CreateAddonCheckoutDto {
  @ApiProperty({ description: 'Id Add-on lấy từ GET /addons' })
  @IsUUID()
  addonId!: string;
}
