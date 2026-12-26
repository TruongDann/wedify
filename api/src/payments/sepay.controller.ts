import { Body, Controller, Headers, Post } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import { SkipRateLimit } from '../common/security/rate-limit.guard';
import { SepayService, type SepayWebhookPayload } from './sepay.service';

/**
 * Webhook SePay: bao moi khoan tien vao tai khoan nhan tien → kich hoat goi (ma WDP…) hoac cong tim (ma WD…).
 * SePay coi la thanh cong khi tra 200/201 kem {"success": true}; mac dinh POST tra 201.
 * Loi xu ly (DB...) tra 5xx → SePay gui lai neu bat "Tu dong gui lai khi server tra loi".
 */
@ApiExcludeController()
@SkipRateLimit()
@Controller('webhooks/sepay')
export class SepayController {
  constructor(private sepay: SepayService) {}

  @Public()
  @Post()
  handle(@Headers('authorization') authorization: string | undefined, @Body() payload: SepayWebhookPayload) {
    this.sepay.verifyApiKey(authorization);
    return this.sepay.handle(payload);
  }
}
