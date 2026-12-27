import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { MusicCategory } from '@prisma/client';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CreateMusicTrackDto {
  @ApiProperty({ example: 'Tên bài hát' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'Hãy nhập tên bài' })
  @MaxLength(120, { message: 'Tên bài tối đa 120 ký tự' })
  name!: string;

  @ApiProperty({ example: 'Tên ca sĩ' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'Hãy nhập ca sĩ hoặc tác giả' })
  @MaxLength(120, { message: 'Ca sĩ hoặc tác giả tối đa 120 ký tự' })
  artist!: string;

  @ApiProperty({ enum: MusicCategory })
  @IsEnum(MusicCategory, { message: 'Nhóm nhạc không hợp lệ' })
  category!: MusicCategory;

  @ApiProperty({ description: 'Trường `filename` nhận từ POST /uploads/library-audios', example: '3f0c…-….mp3' })
  @Matches(/^[a-f0-9-]{36}\.(mp3|m4a|ogg|wav)$/, { message: 'File nhạc không hợp lệ' })
  file!: string;

  @ApiProperty({ description: 'Độ dài bài, tính bằng giây', example: 215 })
  @IsInt()
  @Min(1, { message: 'Không đọc được độ dài bài' })
  @Max(3600, { message: 'Bài dài tối đa 60 phút' })
  duration!: number;

  @ApiProperty({ description: 'Căn cứ được dùng bài này, chỉ quản trị viên thấy', example: 'Hợp đồng số 12/2026' })
  @Transform(trim)
  @IsString()
  @IsNotEmpty({ message: 'Hãy ghi quyền sử dụng của bài' })
  @MaxLength(300, { message: 'Quyền sử dụng tối đa 300 ký tự' })
  license!: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

/** Không đổi file của bài đã có: thiệp đang dùng bài nào thì vẫn nghe đúng bài đó */
export class UpdateMusicTrackDto extends PartialType(OmitType(CreateMusicTrackDto, ['file', 'duration'] as const)) {}
