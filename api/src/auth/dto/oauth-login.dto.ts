import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsEnum, IsOptional, IsString } from 'class-validator';

export enum OAuthProvider {
  GOOGLE = 'google',
  FACEBOOK = 'facebook',
}

export class OAuthLoginDto {
  @ApiProperty({ enum: OAuthProvider })
  @IsEnum(OAuthProvider)
  provider!: OAuthProvider;

  @ApiProperty({ description: 'Access token do Google/Facebook SDK cấp' })
  @IsString()
  accessToken!: string;

  @ApiProperty({
    required: false,
    description: 'Can khi lan dau dang nhap (tao tai khoan). Thieu thi tra ve 428, ma CONSENT_REQUIRED',
  })
  @IsOptional()
  @IsBoolean()
  acceptTerms?: boolean;
}
