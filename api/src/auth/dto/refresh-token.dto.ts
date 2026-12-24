import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class RefreshTokenDto {
  @ApiProperty({ required: false, description: 'Bo trong khi goi tu trinh duyet: token nam trong cookie' })
  @IsOptional()
  @IsString()
  refreshToken?: string;
}
