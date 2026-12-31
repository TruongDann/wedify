import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { FeedbackType } from '@prisma/client';
import { IsEnum, IsOptional, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class CreateFeedbackDto {
  @ApiProperty({ enum: FeedbackType, example: FeedbackType.IDEA })
  @IsEnum(FeedbackType, { message: 'Loại góp ý không hợp lệ' })
  category!: FeedbackType;

  @ApiProperty({ example: 'Mình muốn có thêm mẫu thiệp màu xanh olive.' })
  @IsString()
  @MinLength(1, { message: 'Hãy viết vài dòng góp ý' })
  @MaxLength(2000, { message: 'Tối đa 2000 ký tự' })
  content!: string;

  @ApiPropertyOptional({ description: 'URL ảnh đã tải lên qua POST /uploads/photos' })
  @IsOptional()
  @Matches(/^https?:\/\/\S+$/, { message: 'Ảnh đính kèm không hợp lệ' })
  @MaxLength(1024)
  imageUrl?: string;
}
