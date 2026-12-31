import { ApiProperty, ApiPropertyOptional, OmitType, PartialType } from '@nestjs/swagger';
import { AddonKind, PlanTier } from '@prisma/client';
import { Transform } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsOptional, IsString, Matches, Max, MaxLength, Min } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

/** Tặng / đổi gói cho một tài khoản, không thu tiền */
export class GrantPlanDto {
  @ApiProperty({ enum: PlanTier }) @IsEnum(PlanTier) tier!: PlanTier;
  @ApiPropertyOptional({ description: 'Số tháng (bỏ qua với gói Free)', default: 12 })
  @IsOptional() @IsInt() @Min(1) @Max(120) months?: number;
}

/** Gán giao dịch ngân hàng vào một đơn theo mã chuyển khoản */
export class MatchTransactionDto {
  @ApiProperty({ example: 'WDP1A2B3C4D' })
  @Transform(({ value }) => (typeof value === 'string' ? value.toUpperCase().replace(/[^A-Z0-9]/g, '') : value))
  @Matches(/^(WD[PS][0-9A-F]{8}|WD[0-9A-F]{10})$/, { message: 'Mã đơn không đúng, ví dụ WDP1A2B3C4D' })
  paymentCode!: string;
}

/** Đóng một giao dịch không gắn với đơn nào (đã hoàn tiền tay, tiền không liên quan…) */
export class ResolveTransactionDto {
  @ApiProperty({ example: 'Đã chuyển trả khách' })
  @Transform(trim) @IsString() @MaxLength(255) @Matches(/\S/, { message: 'Hãy ghi cách bạn đã xử lý' }) note!: string;
}

export class CreateAddonDto {
  @ApiProperty({ enum: AddonKind }) @IsEnum(AddonKind) kind!: AddonKind;
  @ApiProperty() @IsInt() @Min(1) @Max(10_000_000) amount!: number;
  @ApiProperty({ description: 'VND' }) @IsInt() @Min(1000) @Max(100_000_000) price!: number;
  @ApiPropertyOptional({ nullable: true }) @IsOptional() @Transform(trim) @IsString() @MaxLength(40) badge?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) @Max(1000) sortOrder?: number;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
}
/** Loại và số lượng không đổi được: `code` gắn với chúng */
export class UpdateAddonDto extends PartialType(OmitType(CreateAddonDto, ['kind', 'amount'] as const)) {}

export class UpdateGiftItemDto {
  @ApiPropertyOptional() @IsOptional() @Transform(trim) @IsString() @MaxLength(60) @Matches(/\S/, { message: 'Hãy nhập tên quà' }) name?: string;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(1) @Max(100_000) heartPrice?: number;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) @Max(1000) sortOrder?: number;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() isActive?: boolean;
}
