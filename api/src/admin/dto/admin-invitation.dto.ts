import { ApiProperty } from '@nestjs/swagger';
import { InvitationStatus } from '@prisma/client';
import { IsIn } from 'class-validator';

/** Admin chỉ gỡ thiệp xuống (về bản nháp); chủ thiệp tự xuất bản lại để hạn lưu và hạn mức được tính đúng. */
export class UpdateAdminInvitationDto {
  @ApiProperty({ enum: [InvitationStatus.DRAFT] })
  @IsIn([InvitationStatus.DRAFT], { message: 'Chỉ gỡ được thiệp về bản nháp' })
  status!: InvitationStatus;
}
