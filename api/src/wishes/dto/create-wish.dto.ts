import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsString, MaxLength, MinLength } from 'class-validator';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class CreateWishDto {
  @ApiProperty({ example: 'Chúc hai bạn trăm năm hạnh phúc!' })
  @Transform(trim)
  @IsString()
  @MinLength(1, { message: 'Hãy nhập lời chúc' })
  @MaxLength(1000)
  message!: string;
}
