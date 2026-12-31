import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SupportTicketStatus, SupportTopic } from '@prisma/client';
import {
  ArrayMaxSize,
  IsArray,
  IsEnum,
  IsOptional,
  IsString,
  IsUUID,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

export const MAX_SUPPORT_IMAGES = 3;

export class SupportMessageDto {
  @ApiProperty({ example: 'Mình đã chuyển khoản nhưng gói chưa được kích hoạt.' })
  @IsString()
  @MinLength(1, { message: 'Hãy viết nội dung' })
  @MaxLength(5000, { message: 'Tối đa 5000 ký tự' })
  content!: string;

  @ApiPropertyOptional({ type: [String], description: `Tối đa ${MAX_SUPPORT_IMAGES} URL ảnh từ POST /uploads/photos` })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(MAX_SUPPORT_IMAGES, { message: `Tối đa ${MAX_SUPPORT_IMAGES} ảnh` })
  @Matches(/^https?:\/\/\S+$/, { each: true, message: 'Ảnh đính kèm không hợp lệ' })
  @MaxLength(1024, { each: true })
  imageUrls?: string[];
}

export class CreateSupportTicketDto extends SupportMessageDto {
  @ApiProperty({ enum: SupportTopic, example: SupportTopic.PAYMENT })
  @IsEnum(SupportTopic, { message: 'Chủ đề không hợp lệ' })
  topic!: SupportTopic;

  @ApiProperty({ example: 'Gói Premium chưa được kích hoạt' })
  @IsString()
  @MinLength(3, { message: 'Tiêu đề quá ngắn' })
  @MaxLength(200, { message: 'Tối đa 200 ký tự' })
  subject!: string;

  @ApiPropertyOptional({ description: 'Thiệp liên quan (của chính người gửi)' })
  @IsOptional()
  @IsUUID('all', { message: 'Thiệp không hợp lệ' })
  invitationId?: string;
}

export class UpdateSupportTicketDto {
  @ApiProperty({ enum: SupportTicketStatus })
  @IsEnum(SupportTicketStatus, { message: 'Trạng thái không hợp lệ' })
  status!: SupportTicketStatus;
}
