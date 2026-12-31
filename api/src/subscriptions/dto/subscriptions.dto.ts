import { ApiProperty } from '@nestjs/swagger';
import { PlanTier } from '@prisma/client';
import { IsEnum, IsInt, IsString } from 'class-validator';

export class CreateCheckoutDto {
  @ApiProperty({ enum: PlanTier, example: PlanTier.BASIC, description: 'Gói muốn đăng ký (không nhận FREE)' })
  @IsEnum(PlanTier)
  tier!: PlanTier;
}

export class SubscriptionWebhookDto {
  @IsString()
  paymentCode!: string;

  @IsInt()
  amount!: number;

  @IsString()
  signature!: string;
}
