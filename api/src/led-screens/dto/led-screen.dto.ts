import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

export const LED_ASPECTS = ['16:9', '21:9', '32:9', 'custom'] as const;
export const LED_THEMES = ['stage', 'gold', 'curtain', 'stars', 'galaxy', 'dusk', 'velvet', 'silk', 'petals'] as const;
/** script: tên viết tay · monogram: chữ lồng hai chữ cái đầu · classic: chữ in có chân, giãn rộng */
export const LED_LAYOUTS = ['script', 'monogram', 'classic'] as const;
/** Khung phía sau chữ để dễ đọc trên ảnh nhiều chi tiết */
export const LED_PANELS = ['none', 'light', 'dark'] as const;
/** Hiệu ứng động phủ lên ảnh nền */
export const LED_EFFECTS = ['none', 'sparkle', 'petals', 'bokeh'] as const;
/** Ảnh nền: rỗng (dùng nền động), ảnh có sẵn của Wedify hoặc ảnh người dùng tải lên (URL http/https) */
const BACKDROP_URL = /^(|\/assets\/images\/led\/[a-z0-9-]+\.(webp|jpg|png)|https?:\/\/\S+)$/;

const HEX = /^#[0-9a-fA-F]{6}$/;

/** Chữ trên màn hình. Mọi dòng có thể để trống để ẩn. */
export class LedContentDto {
  @ApiPropertyOptional({ enum: LED_LAYOUTS, default: 'script' })
  @IsOptional()
  @IsIn(LED_LAYOUTS, { message: 'Kiểu chữ không hợp lệ' })
  layout?: (typeof LED_LAYOUTS)[number];

  @ApiPropertyOptional({ example: 'B&C', description: 'Chữ lồng; để trống thì lấy chữ cái đầu tên gọi của hai bạn' })
  @IsOptional()
  @IsString()
  @MaxLength(8, { message: 'Chữ lồng tối đa 8 ký tự' })
  monogram?: string;

  @ApiProperty({ example: 'Lễ thành hôn' })
  @IsString()
  @MaxLength(60, { message: 'Dòng trên tối đa 60 ký tự' })
  eyebrow!: string;

  @ApiProperty({ example: 'Minh Quang' })
  @IsString()
  @MaxLength(60, { message: 'Tên tối đa 60 ký tự' })
  groom!: string;

  @ApiProperty({ example: 'Thu Hà' })
  @IsString()
  @MaxLength(60, { message: 'Tên tối đa 60 ký tự' })
  bride!: string;

  @ApiProperty({ example: '&', description: 'Ký tự nối hai tên' })
  @IsString()
  @MaxLength(4)
  joiner!: string;

  @ApiProperty({ example: '20.12.2026' })
  @IsString()
  @MaxLength(60, { message: 'Dòng ngày tối đa 60 ký tự' })
  date!: string;

  @ApiProperty({ example: 'Cảm ơn quý khách đã đến chung vui' })
  @IsString()
  @MaxLength(120, { message: 'Dòng dưới tối đa 120 ký tự' })
  footer!: string;

  @ApiPropertyOptional({ example: '/assets/images/led/rose-arch.webp', description: 'Ảnh nền; trống thì dùng nền động theo theme' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  @Matches(BACKDROP_URL, { message: 'Ảnh nền không hợp lệ' })
  backdrop?: string;

  @ApiPropertyOptional({ example: 50, description: 'Điểm lấy nét ngang của ảnh nền (%)' })
  @IsOptional()
  @IsNumber()
  @Min(0, { message: 'Vị trí ảnh không hợp lệ' })
  @Max(100, { message: 'Vị trí ảnh không hợp lệ' })
  backdropX?: number;

  @ApiPropertyOptional({ example: 50, description: 'Điểm lấy nét dọc của ảnh nền (%)' })
  @IsOptional()
  @IsNumber()
  @Min(0, { message: 'Vị trí ảnh không hợp lệ' })
  @Max(100, { message: 'Vị trí ảnh không hợp lệ' })
  backdropY?: number;

  @ApiPropertyOptional({ enum: LED_EFFECTS, default: 'sparkle' })
  @IsOptional()
  @IsIn(LED_EFFECTS, { message: 'Hiệu ứng không hợp lệ' })
  effect?: (typeof LED_EFFECTS)[number];

  @ApiPropertyOptional({ example: 50, description: 'Tâm khối chữ theo chiều ngang (%)' })
  @IsOptional()
  @IsNumber()
  @Min(0, { message: 'Vị trí chữ không hợp lệ' })
  @Max(100, { message: 'Vị trí chữ không hợp lệ' })
  textX?: number;

  @ApiPropertyOptional({ example: 50, description: 'Tâm khối chữ theo chiều dọc (%)' })
  @IsOptional()
  @IsNumber()
  @Min(0, { message: 'Vị trí chữ không hợp lệ' })
  @Max(100, { message: 'Vị trí chữ không hợp lệ' })
  textY?: number;

  @ApiPropertyOptional({ example: 88, description: 'Độ rộng tối đa của khối chữ (% chiều ngang)' })
  @IsOptional()
  @IsNumber()
  @Min(20, { message: 'Khung chữ rộng tối thiểu 20%' })
  @Max(100, { message: 'Khung chữ tối đa 100%' })
  textWidth?: number;

  @ApiPropertyOptional({ enum: LED_PANELS, default: 'none' })
  @IsOptional()
  @IsIn(LED_PANELS, { message: 'Khung sau chữ không hợp lệ' })
  panel?: (typeof LED_PANELS)[number];

  @ApiProperty({ example: '#ffffff' })
  @Matches(HEX, { message: 'Màu chữ không hợp lệ' })
  textColor!: string;

  @ApiProperty({ example: '#f5d27a' })
  @Matches(HEX, { message: 'Màu nhấn không hợp lệ' })
  accentColor!: string;

  @ApiProperty({ example: 1, minimum: 0.6, maximum: 1.6 })
  @IsNumber({}, { message: 'Cỡ chữ không hợp lệ' })
  @Min(0.6, { message: 'Cỡ chữ tối thiểu 60%' })
  @Max(1.6, { message: 'Cỡ chữ tối đa 160%' })
  fontScale!: number;
}

export class SaveLedScreenDto {
  @ApiProperty({ example: 'Màn hình sảnh tiệc' })
  @IsString()
  @MinLength(1, { message: 'Hãy đặt tên màn hình' })
  @MaxLength(120, { message: 'Tối đa 120 ký tự' })
  title!: string;

  @ApiProperty({ enum: LED_ASPECTS })
  @IsIn(LED_ASPECTS, { message: 'Tỉ lệ không hợp lệ' })
  aspect!: (typeof LED_ASPECTS)[number];

  @ApiProperty({ example: 1920, description: 'Độ phân giải ngang (px)' })
  @IsInt()
  @Min(320, { message: 'Chiều ngang tối thiểu 320px' })
  @Max(15360, { message: 'Chiều ngang tối đa 15360px' })
  width!: number;

  @ApiProperty({ example: 1080, description: 'Độ phân giải dọc (px)' })
  @IsInt()
  @Min(120, { message: 'Chiều dọc tối thiểu 120px' })
  @Max(8640, { message: 'Chiều dọc tối đa 8640px' })
  height!: number;

  @ApiProperty({ enum: LED_THEMES })
  @IsIn(LED_THEMES, { message: 'Phông nền không hợp lệ' })
  theme!: (typeof LED_THEMES)[number];

  @ApiProperty({ type: LedContentDto })
  @ValidateNested()
  @Type(() => LedContentDto)
  content!: LedContentDto;
}

export class CreateLedScreenDto {
  @ApiPropertyOptional({ type: SaveLedScreenDto, description: 'Bỏ trống để tạo từ hồ sơ cưới với giá trị mặc định' })
  @IsOptional()
  @ValidateNested()
  @Type(() => SaveLedScreenDto)
  screen?: SaveLedScreenDto;
}
