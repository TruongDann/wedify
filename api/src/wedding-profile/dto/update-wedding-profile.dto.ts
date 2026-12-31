import { ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { ArrayMaxSize, IsArray, IsIn, IsOptional, IsString, Matches, MaxLength, ValidateNested } from 'class-validator';

// "YYYY-MM-DDTHH:mm" theo giờ địa phương (giống eventDate của tiện ích lịch), hoặc chuỗi rỗng = chưa chọn
const LOCAL_DATETIME = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})?$/;

export class CeremonyDto {
  @ApiPropertyOptional({ example: 'Lễ thành hôn' })
  @IsString()
  @MaxLength(100)
  name!: string;

  @ApiPropertyOptional({ example: '2027-12-18T17:30' })
  @IsString()
  @Matches(LOCAL_DATETIME, { message: 'Thời gian không hợp lệ' })
  time!: string;

  @ApiPropertyOptional({ example: 'Nhà hàng Vườn Ô Liu' })
  @IsString()
  @MaxLength(150)
  place!: string;

  @ApiPropertyOptional({ example: 'Số 25 Nghi Tàm, Tây Hồ, Hà Nội' })
  @IsString()
  @MaxLength(300)
  address!: string;
}

export class GiftAccountDto {
  @ApiPropertyOptional({ enum: ['bride', 'groom'] })
  @IsIn(['bride', 'groom'], { message: 'Hãy chọn nhà gái hoặc nhà trai' })
  side!: 'bride' | 'groom';

  @ApiPropertyOptional({ example: 'VCB', description: 'Mã ngân hàng VietQR' })
  @IsString()
  @MaxLength(20, { message: 'Mã ngân hàng không hợp lệ' })
  bankCode!: string;

  @ApiPropertyOptional({ example: '0123456789' })
  @IsString()
  @Matches(/^[0-9A-Za-z]{0,30}$/, { message: 'Số tài khoản chỉ gồm chữ và số' })
  accountNumber!: string;

  @ApiPropertyOptional({ example: 'NGUYEN MINH ANH' })
  @IsString()
  @MaxLength(100, { message: 'Tên chủ tài khoản tối đa 100 ký tự' })
  accountName!: string;
}

/** Lưu cả hồ sơ một lần (PUT): trường không gửi giữ nguyên giá trị cũ. */
export class UpdateWeddingProfileDto {
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(100) brideName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(100) groomName?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(100) brideFather?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(100) brideMother?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(100) groomFather?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() @MaxLength(100) groomMother?: string;

  @ApiPropertyOptional({ example: '2027-12-18T17:30' })
  @IsOptional()
  @IsString()
  @Matches(LOCAL_DATETIME, { message: 'Ngày cưới không hợp lệ' })
  weddingDate?: string;

  @ApiPropertyOptional({ type: [CeremonyDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(6, { message: 'Tối đa 6 lễ' })
  @ValidateNested({ each: true })
  @Type(() => CeremonyDto)
  ceremonies?: CeremonyDto[];

  @ApiPropertyOptional({ type: [GiftAccountDto] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(4, { message: 'Tối đa 4 tài khoản' })
  @ValidateNested({ each: true })
  @Type(() => GiftAccountDto)
  giftAccounts?: GiftAccountDto[];
}
