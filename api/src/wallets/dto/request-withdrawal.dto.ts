import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsInt, IsOptional, Min, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { BankAccountDto } from './bank-account.dto';

export class RequestWithdrawalDto {
  @ApiProperty({ example: 500000 })
  @IsInt()
  @Min(50000, { message: 'Số tiền rút tối thiểu là 50.000đ' })
  amount!: number;

  @ApiPropertyOptional({
    type: BankAccountDto,
    description: 'Bỏ trống để rút về tài khoản đã lưu (GET /wallet/bank-account)',
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => BankAccountDto)
  bankInfo?: BankAccountDto;
}
