import { ApiPropertyOptional } from '@nestjs/swagger';
import { FeedbackStatus } from '@prisma/client';
import { IsEnum, IsOptional, IsString, MaxLength } from 'class-validator';

/** Admin đổi trạng thái và/hoặc trả lời góp ý. Có adminReply mà không gửi status thì tự chuyển RESPONDED. */
export class UpdateFeedbackDto {
  @ApiPropertyOptional({ enum: FeedbackStatus })
  @IsOptional()
  @IsEnum(FeedbackStatus, { message: 'Trạng thái không hợp lệ' })
  status?: FeedbackStatus;

  @ApiPropertyOptional({ example: 'Cảm ơn bạn, Wedify sẽ thêm mẫu này trong tháng tới.' })
  @IsOptional()
  @IsString()
  @MaxLength(2000, { message: 'Tối đa 2000 ký tự' })
  adminReply?: string;
}
