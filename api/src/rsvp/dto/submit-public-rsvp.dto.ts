import { ApiProperty } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsString, MaxLength, MinLength } from 'class-validator';
import { SubmitRsvpDto } from './submit-rsvp.dto';

const trim = ({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value);

export class SubmitPublicRsvpDto extends SubmitRsvpDto {
  @ApiProperty({ example: 'Nguyễn Văn A' })
  @Transform(trim)
  @IsString()
  @MinLength(1, { message: 'Hãy nhập tên của bạn' })
  @MaxLength(80)
  name!: string;
}
