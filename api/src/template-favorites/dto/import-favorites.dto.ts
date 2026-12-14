import { ApiProperty } from '@nestjs/swagger';
import { ArrayMaxSize, IsArray, Matches } from 'class-validator';

export const TEMPLATE_KEY_PATTERN = /^[A-Za-z0-9_-]{1,100}$/;

/** Gộp danh sách mẫu yêu thích cũ (lưu trên trình duyệt) vào tài khoản. */
export class ImportFavoritesDto {
  @ApiProperty({ type: [String], example: ['ivory-keepsake'] })
  @IsArray()
  @ArrayMaxSize(200)
  @Matches(TEMPLATE_KEY_PATTERN, { each: true, message: 'Mã mẫu không hợp lệ' })
  templateKeys!: string[];
}
