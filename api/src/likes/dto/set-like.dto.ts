import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, Matches } from 'class-validator';

export const VISITOR_ID_PATTERN = /^[A-Za-z0-9-]{8,64}$/;

export class SetLikeDto {
  @ApiProperty({ description: 'Mã ngẫu nhiên trình duyệt tự sinh, mỗi trình duyệt 1 lượt / thiệp' })
  @Matches(VISITOR_ID_PATTERN, { message: 'visitorId không hợp lệ' })
  visitorId!: string;

  @ApiProperty({ description: 'true = thích, false = bỏ thích' })
  @IsBoolean()
  liked!: boolean;
}
