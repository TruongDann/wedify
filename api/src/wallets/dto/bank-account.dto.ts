import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsString, Matches, MaxLength, MinLength } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

/** Tài khoản nhận tiền rút từ ví. Dùng cho PUT /wallet/bank-account và bankInfo khi rút. */
export class BankAccountDto {
  @ApiProperty({ example: 'VCB', description: 'Mã ngân hàng VietQR' })
  @Transform(trim)
  @IsString()
  @Matches(/^[A-Za-z0-9]{2,20}$/, { message: 'Hãy chọn ngân hàng' })
  bankCode!: string;

  @ApiProperty({ example: 'Vietcombank' })
  @Transform(trim)
  @IsString()
  @MinLength(2, { message: 'Hãy chọn ngân hàng' })
  @MaxLength(100)
  bankName!: string;

  @ApiProperty({ example: '0123456789' })
  @Transform(({ value }) => (typeof value === 'string' ? value.replace(/[\s.-]/g, '') : value))
  @IsString()
  @Matches(/^[0-9A-Za-z]{6,30}$/, { message: 'Số tài khoản gồm 6–30 chữ số' })
  accountNumber!: string;

  @ApiProperty({ example: 'NGUYEN VAN AN' })
  @Transform(trim)
  @IsString()
  @MinLength(2, { message: 'Nhập tên chủ tài khoản' })
  @MaxLength(100, { message: 'Tối đa 100 ký tự' })
  accountHolder!: string;
}
