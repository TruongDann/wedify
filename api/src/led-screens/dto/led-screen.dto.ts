import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsBoolean,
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

/** led: màn hình LED tiệc cưới · video: video dạm ngõ 16:9 (xuất MP4 ở trình duyệt) */
export const LED_KINDS = ['led', 'video'] as const;
export type LedKind = (typeof LED_KINDS)[number];

export const LED_ASPECTS = ['16:9', '21:9', '32:9', '4:3', '9:16', '3:4', 'custom'] as const;
/** 9 nền vẽ canvas 2D + 4 cảnh truyền thống + 3 nền 3D (three.js) + 16 cảnh nhiều lớp */
export const LED_THEMES = [
  'stage',
  'gold',
  'curtain',
  'stars',
  'galaxy',
  'dusk',
  'velvet',
  'silk',
  'petals',
  'songhy',
  'lotus',
  'peach',
  'lantern',
  'garden',
  'meadow',
  'swan',
  'spring',
  'garden-aisle',
  'beach-vow',
  'evening-party',
  'silk-hall',
  'glass-house',
  'family-rite',
  'chapel',
  'hoi-an',
  'ballroom',
  'boho',
  'fan-moon',
  'cloud-candy',
  'cloud-sea',
  'paper-pink',
  'paper-red',
  'paper-moon',
  'aurora',
  'ribbons',
  'cosmos',
] as const;
/** script: tên viết tay · monogram: chữ lồng hai chữ cái đầu · classic: chữ in có chân, giãn rộng */
export const LED_LAYOUTS = ['script', 'monogram', 'classic'] as const;
/** Khung phía sau chữ để dễ đọc trên ảnh nhiều chi tiết */
export const LED_PANELS = ['none', 'light', 'dark'] as const;
/** Hiệu ứng động phủ lên ảnh nền */
export const LED_EFFECTS = ['none', 'sparkle', 'petals', 'bokeh', 'fireworks', 'hearts', 'confetti', 'snow', 'bubbles', 'fireflies'] as const;
export const LED_MUSIC_REPEATS = ['all', 'one'] as const;
/** Nhạc: file đã tải lên hoặc nhạc trong thư viện (URL http/https) */
const AUDIO_URL = /^https?:\/\/\S{1,500}$/;
/** Ảnh nền: rỗng (dùng nền động), ảnh có sẵn của Wedify hoặc ảnh người dùng tải lên (URL http/https) */
const BACKDROP_URL = /^(|\/assets\/images\/led\/[a-z0-9-]+\.(webp|jpg|png)|https?:\/\/\S+)$/;

const HEX = /^#[0-9a-fA-F]{6}$/;

export const LED_ELEMENT_KINDS = ['text', 'line', 'panel'] as const;
export const LED_TEXT_BOXES = ['none', 'light', 'dark', 'ring'] as const;
export const LED_TEXT_FIELDS = ['eyebrow', 'names', 'monogram', 'date', 'lunar', 'footer'] as const;
export const LED_TEXT_ALIGNS = ['left', 'center', 'right'] as const;
export const LED_TRANSITIONS = ['fade', 'slide', 'zoom', 'none'] as const;
export const LED_TONES = ['main', 'accent'] as const;
/** Màu CSS từ bảng màu của editor: #rgb(a) / #rrggbb(aa), rgb()/rgba(), transparent */
const CSS_COLOR = /^(#[0-9a-fA-F]{3,8}|rgba?\(\s*[\d.]+%?\s*,\s*[\d.]+%?\s*,\s*[\d.]+%?\s*(,\s*[\d.]+%?\s*)?\)|transparent)$/;
const COLOR_MSG = { message: 'Màu không hợp lệ' };
export const LED_BORDER_STYLES = ['solid', 'dashed', 'dotted', 'none'] as const;
export const LED_BORDER_POSITIONS = ['all', 'top', 'bottom', 'left', 'right'] as const;
export const LED_TEXT_EFFECTS = ['none', 'shadow', 'lift', 'hollow', 'splice', 'outline', 'echo', 'glitch', 'neon', 'background', 'curve', 'metal', 'puffy'] as const;
export const LED_ANIMATIONS = ['none', 'fadeIn', 'slideIn', 'slideUp', 'slideDown', 'slideLeft', 'slideRight', 'bounce', 'pulse', 'shake', 'zoom'] as const;
export const LED_DECORATIONS = ['none', 'underline', 'line-through'] as const;

/** Bốn cạnh (px theo độ phân giải màn hình): khoảng đệm */
export class LedSidesDto {
  @IsNumber() @Min(0) @Max(2000) top!: number;
  @IsNumber() @Min(0) @Max(2000) right!: number;
  @IsNumber() @Min(0) @Max(2000) bottom!: number;
  @IsNumber() @Min(0) @Max(2000) left!: number;
}

export class LedRadiusDto {
  @IsNumber() @Min(0) @Max(2000) topLeft!: number;
  @IsNumber() @Min(0) @Max(2000) topRight!: number;
  @IsNumber() @Min(0) @Max(2000) bottomLeft!: number;
  @IsNumber() @Min(0) @Max(2000) bottomRight!: number;
}

export class LedBorderDto {
  @IsNumber() @Min(0) @Max(200) width!: number;
  @Matches(CSS_COLOR, COLOR_MSG) color!: string;
  @IsIn(LED_BORDER_STYLES) style!: (typeof LED_BORDER_STYLES)[number];
  @IsIn(LED_BORDER_POSITIONS) position!: (typeof LED_BORDER_POSITIONS)[number];
}

export class LedDropShadowDto {
  @IsBoolean() enabled!: boolean;
  @IsNumber() @Min(-500) @Max(500) x!: number;
  @IsNumber() @Min(-500) @Max(500) y!: number;
  @IsNumber() @Min(0) @Max(500) blur!: number;
  @Matches(CSS_COLOR, COLOR_MSG) color!: string;
}

/** Hiệu ứng chữ như editor thiệp */
export class LedTextEffectDto {
  @IsIn(LED_TEXT_EFFECTS) type!: (typeof LED_TEXT_EFFECTS)[number];
  @IsNumber() @Min(-1000) @Max(1000) offset!: number;
  @IsNumber() @Min(-360) @Max(360) direction!: number;
  @IsNumber() @Min(0) @Max(1000) blur!: number;
  @IsNumber() @Min(0) @Max(100) transparency!: number;
  @Matches(CSS_COLOR, COLOR_MSG) color!: string;
  @IsNumber() @Min(0) @Max(1000) intensity!: number;
  @IsNumber() @Min(0) @Max(1000) spread!: number;
  @IsOptional() @IsNumber() @Min(0) @Max(1000) roundness?: number;
  @IsNumber() @Min(-100) @Max(100) curveAmount!: number;
}

/** Hiệu ứng xuất hiện / lặp như editor thiệp */
export class LedAnimationDto {
  @IsBoolean() enabled!: boolean;
  @IsBoolean() continuous!: boolean;
  @IsIn(LED_ANIMATIONS) type!: (typeof LED_ANIMATIONS)[number];
  @IsOptional() @IsNumber() @Min(0) @Max(30) duration?: number;
  @IsOptional() @IsNumber() @Min(0) @Max(60) delay?: number;
}

/** Tên font: không cho ký tự có thể phá chuỗi CSS */
const FONT_NAME = /^[^"'\\;{}<>]{1,80}$/;

/** Một phần tử trên màn hình (hộp văn bản, đường kẻ, khung mờ). Vị trí, cỡ tính theo % khung. */
export class LedElementDto {
  @ApiProperty({ example: 'el-1' })
  @IsString()
  @MaxLength(40)
  id!: string;

  @ApiProperty({ enum: LED_ELEMENT_KINDS })
  @IsIn(LED_ELEMENT_KINDS, { message: 'Loại phần tử không hợp lệ' })
  kind!: (typeof LED_ELEMENT_KINDS)[number];

  @ApiProperty({ example: 'Quốc Bảo & Lan Chi' })
  @IsString()
  @MaxLength(300, { message: 'Mỗi hộp văn bản tối đa 300 ký tự' })
  text!: string;

  @ApiProperty({ example: 50, description: 'Tâm theo chiều ngang (%)' })
  @IsNumber()
  @Min(0, { message: 'Vị trí chữ không hợp lệ' })
  @Max(100, { message: 'Vị trí chữ không hợp lệ' })
  x!: number;

  @ApiProperty({ example: 50, description: 'Tâm theo chiều dọc (%)' })
  @IsNumber()
  @Min(0, { message: 'Vị trí chữ không hợp lệ' })
  @Max(100, { message: 'Vị trí chữ không hợp lệ' })
  y!: number;

  @ApiProperty({ example: 80, description: 'Bề ngang (% khung)' })
  @IsNumber()
  @Min(1, { message: 'Hộp quá hẹp' })
  @Max(100, { message: 'Hộp rộng tối đa 100%' })
  width!: number;

  @ApiProperty({ example: 10, description: 'Cỡ chữ / độ dày / chiều cao (% chiều cao khung)' })
  @IsNumber()
  @Min(0.1, { message: 'Cỡ chữ quá nhỏ' })
  @Max(100, { message: 'Cỡ chữ quá lớn' })
  size!: number;

  @ApiProperty({ example: 'Ephesis' })
  @IsString()
  @Matches(FONT_NAME, { message: 'Font chữ không hợp lệ' })
  font!: string;

  @ApiProperty({ example: '#ffffff' })
  @Matches(CSS_COLOR, { message: 'Màu chữ không hợp lệ' })
  color!: string;

  @ApiProperty({ example: 400 })
  @IsInt()
  @Min(100)
  @Max(900)
  weight!: number;

  @ApiProperty()
  @IsBoolean()
  italic!: boolean;

  @ApiProperty({ enum: LED_TEXT_ALIGNS })
  @IsIn(LED_TEXT_ALIGNS)
  align!: (typeof LED_TEXT_ALIGNS)[number];

  @ApiProperty({ example: 0.1, description: 'Giãn chữ (em)' })
  @IsNumber()
  @Min(-0.2)
  @Max(2)
  spacing!: number;

  @ApiProperty({ example: 1.2 })
  @IsNumber()
  @Min(0.5)
  @Max(3)
  lineHeight!: number;

  @ApiProperty()
  @IsBoolean()
  upper!: boolean;

  @ApiProperty()
  @IsBoolean()
  shadow!: boolean;

  @ApiProperty({ enum: LED_TEXT_BOXES })
  @IsIn(LED_TEXT_BOXES)
  box!: (typeof LED_TEXT_BOXES)[number];

  @ApiProperty({ example: 1 })
  @IsNumber()
  @Min(0.05)
  @Max(1)
  opacity!: number;

  @ApiProperty({ example: 0 })
  @IsNumber()
  @Min(-180)
  @Max(180)
  rotation!: number;

  @ApiPropertyOptional({ enum: LED_TONES, description: 'Màu theo màu chủ đạo của màn hình' })
  @IsOptional()
  @IsIn(LED_TONES)
  tone?: (typeof LED_TONES)[number];

  @ApiPropertyOptional({ enum: LED_TEXT_FIELDS, description: 'Gắn với thông tin cưới' })
  @IsOptional()
  @IsIn(LED_TEXT_FIELDS)
  field?: (typeof LED_TEXT_FIELDS)[number];

  @ApiPropertyOptional({ example: 'g-1', description: 'Các phần tử cùng nhóm' })
  @IsOptional()
  @IsString()
  @Matches(/^[\w-]{1,40}$/, { message: 'Nhóm phần tử không hợp lệ' })
  groupId?: string;

  @ApiPropertyOptional({ description: 'Khóa vị trí trên khung' })
  @IsOptional()
  @IsBoolean()
  locked?: boolean;

  // Kiểu chữ như editor thiệp (px theo độ phân giải màn hình)
  @ApiPropertyOptional({ enum: LED_DECORATIONS })
  @IsOptional()
  @IsIn(LED_DECORATIONS)
  decoration?: (typeof LED_DECORATIONS)[number];

  @ApiPropertyOptional({ example: 'transparent' })
  @IsOptional()
  @Matches(CSS_COLOR, COLOR_MSG)
  background?: string;

  @ApiPropertyOptional({ type: LedSidesDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => LedSidesDto)
  padding?: LedSidesDto;

  @ApiPropertyOptional({ type: LedBorderDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => LedBorderDto)
  border?: LedBorderDto;

  @ApiPropertyOptional({ type: LedRadiusDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => LedRadiusDto)
  radius?: LedRadiusDto;

  @ApiPropertyOptional({ type: LedDropShadowDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => LedDropShadowDto)
  dropShadow?: LedDropShadowDto;

  @ApiPropertyOptional({ type: LedTextEffectDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => LedTextEffectDto)
  effect?: LedTextEffectDto;

  @ApiPropertyOptional({ type: LedAnimationDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => LedAnimationDto)
  animation?: LedAnimationDto;
}

/** Một bài trong danh sách phát */
export class LedTrackDto {
  @ApiProperty({ example: 't-1a2b3c' })
  @Matches(/^[\w-]{1,40}$/, { message: 'Mã bài nhạc không hợp lệ' })
  id!: string;

  @ApiProperty({ example: 'Beautiful In White' })
  @IsString()
  @MinLength(1)
  @MaxLength(120, { message: 'Tên bài tối đa 120 ký tự' })
  name!: string;

  @ApiPropertyOptional({ example: 'Westlife' })
  @IsOptional()
  @IsString()
  @MaxLength(120)
  artist?: string;

  @ApiProperty({ example: 'http://localhost:4000/api/v1/uploads/audios/x.mp3' })
  @Matches(AUDIO_URL, { message: 'Đường dẫn nhạc không hợp lệ' })
  src!: string;
}

export class LedMusicDto {
  @ApiProperty({ type: [LedTrackDto] })
  @IsArray()
  @ArrayMaxSize(30, { message: 'Danh sách phát tối đa 30 bài' })
  @ValidateNested({ each: true })
  @Type(() => LedTrackDto)
  tracks!: LedTrackDto[];

  @ApiProperty({ enum: LED_MUSIC_REPEATS, description: 'all: lặp cả danh sách · one: lặp một bài' })
  @IsIn(LED_MUSIC_REPEATS)
  repeat!: (typeof LED_MUSIC_REPEATS)[number];

  @ApiProperty()
  @IsBoolean()
  shuffle!: boolean;

  @ApiProperty({ minimum: 0, maximum: 100 })
  @IsInt()
  @Min(0)
  @Max(100)
  volume!: number;
}

/** Một trang thêm của màn hình LED chuyển cảnh (trang đầu là theme + content của chính màn hình) */
export class LedPageDto {
  @ApiProperty({ example: 'p-1' })
  @IsString()
  @MinLength(1)
  @MaxLength(40)
  id!: string;

  @ApiProperty({ enum: LED_THEMES })
  @IsIn(LED_THEMES, { message: 'Phông nền không hợp lệ' })
  theme!: (typeof LED_THEMES)[number];

  @ApiPropertyOptional({ description: 'Ảnh nền; trống thì dùng nền động theo theme' })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  @Matches(BACKDROP_URL, { message: 'Ảnh nền không hợp lệ' })
  backdrop?: string;

  @IsOptional() @IsNumber() @Min(0) @Max(100) backdropX?: number;
  @IsOptional() @IsNumber() @Min(0) @Max(100) backdropY?: number;

  @ApiPropertyOptional({ enum: LED_EFFECTS, default: 'sparkle' })
  @IsOptional()
  @IsIn(LED_EFFECTS, { message: 'Hiệu ứng không hợp lệ' })
  effect?: (typeof LED_EFFECTS)[number];

  @IsOptional() @IsNumber() @Min(0) @Max(100) textX?: number;
  @IsOptional() @IsNumber() @Min(0) @Max(100) textY?: number;
  @IsOptional() @IsNumber() @Min(20) @Max(100) textWidth?: number;
  @IsOptional() @IsNumber() @Min(0.6) @Max(1.6) fontScale?: number;

  @ApiProperty({ example: '#ffffff' })
  @Matches(HEX, { message: 'Màu chữ không hợp lệ' })
  textColor!: string;

  @ApiProperty({ example: '#f5d27a' })
  @Matches(HEX, { message: 'Màu nhấn không hợp lệ' })
  accentColor!: string;

  @ApiProperty({ example: 8, minimum: 3, maximum: 30, description: 'Số giây hiện trang' })
  @IsNumber()
  @Min(3, { message: 'Mỗi trang hiện ít nhất 3 giây' })
  @Max(30, { message: 'Mỗi trang hiện tối đa 30 giây' })
  duration!: number;

  @ApiProperty({ type: [LedElementDto] })
  @IsArray()
  @ArrayMaxSize(40, { message: 'Tối đa 40 phần tử trên một trang' })
  @ValidateNested({ each: true })
  @Type(() => LedElementDto)
  texts!: LedElementDto[];
}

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

  @ApiPropertyOptional({ type: [LedElementDto], description: 'Hộp văn bản, đường kẻ, khung mờ; không có thì vẽ theo bố cục cũ' })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(40, { message: 'Tối đa 40 phần tử trên một màn hình' })
  @ValidateNested({ each: true })
  @Type(() => LedElementDto)
  texts?: LedElementDto[];

  @ApiPropertyOptional({ type: LedMusicDto, description: 'Danh sách nhạc phát khi trình chiếu' })
  @IsOptional()
  @ValidateNested()
  @Type(() => LedMusicDto)
  music?: LedMusicDto;

  @ApiPropertyOptional({ example: 8, minimum: 3, maximum: 30, description: 'Số giây hiện trang đầu khi có nhiều trang' })
  @IsOptional()
  @IsNumber()
  @Min(3, { message: 'Mỗi trang hiện ít nhất 3 giây' })
  @Max(30, { message: 'Mỗi trang hiện tối đa 30 giây' })
  duration?: number;

  @ApiPropertyOptional({ enum: LED_TRANSITIONS, default: 'fade' })
  @IsOptional()
  @IsIn(LED_TRANSITIONS, { message: 'Kiểu chuyển cảnh không hợp lệ' })
  transition?: (typeof LED_TRANSITIONS)[number];

  @ApiPropertyOptional({ type: [LedPageDto], description: 'Các trang sau trang đầu; chỉ có ở màn hình LED' })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(7, { message: 'Tối đa 8 trang trên một màn hình' })
  @ValidateNested({ each: true })
  @Type(() => LedPageDto)
  pages?: LedPageDto[];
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

export class LedScreensQueryDto {
  @ApiPropertyOptional({ enum: LED_KINDS, default: 'led' })
  @IsOptional()
  @IsIn(LED_KINDS, { message: 'Loại không hợp lệ' })
  kind?: LedKind;
}

export class CreateLedScreenDto {
  @ApiPropertyOptional({ enum: LED_KINDS, default: 'led' })
  @IsOptional()
  @IsIn(LED_KINDS, { message: 'Loại không hợp lệ' })
  kind?: LedKind;

  @ApiPropertyOptional({ type: SaveLedScreenDto, description: 'Bỏ trống để tạo từ hồ sơ cưới với giá trị mặc định' })
  @IsOptional()
  @ValidateNested()
  @Type(() => SaveLedScreenDto)
  screen?: SaveLedScreenDto;
}
