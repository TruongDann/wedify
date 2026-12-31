import { Injectable, Logger, ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BankTransactionStatus } from '@prisma/client';
import { timingSafeEqual } from 'crypto';
import { ADDON_CODE_PREFIX, AddonsService } from '../addons/addons.service';
import { HeartsService } from '../hearts/hearts.service';
import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionsService, type BankSettleResult } from '../subscriptions/subscriptions.service';

/** Body SePay gui (https://docs.sepay.vn/tich-hop-webhooks.html). Gia tri co the la chuoi neu chon form-urlencoded. */
export interface SepayWebhookPayload {
  id: number | string;
  gateway?: string | null;
  transactionDate?: string | null;
  accountNumber?: string | null;
  subAccount?: string | null;
  code?: string | null;
  content?: string | null;
  transferType?: string | null;
  description?: string | null;
  transferAmount: number | string;
  accumulated?: number | string | null;
  referenceCode?: string | null;
}

// Ma don Wedify: goi WDP + 8 hex (SubscriptionsService), Add-on WDS + 8 hex (AddonsService), nap tim WD + 10 hex
// (HeartsService). "WDP" / "WDS" khong bao gio khop mau nap tim vi P, S khong phai ky tu hex.
const CODE_PATTERNS = [/WDP[0-9A-F]{8}/g, /WDS[0-9A-F]{8}/g, /WD[0-9A-F]{10}/g];

/** Tim cac ma don trong noi dung chuyen khoan. Ngan hang hay chen dau cach/gach/cham hoac doi chu hoa. */
export const extractPaymentCodes = (...texts: (string | null | undefined)[]) => {
  const found = new Set<string>();
  for (const text of texts) {
    if (!text) continue;
    const upper = text.toUpperCase();
    // Ban giu nguyen va ban bo ky tu phan cach (vd "WDP 1A2B-3C4D" → "WDP1A2B3C4D")
    for (const variant of [upper, upper.replace(/[^A-Z0-9]/g, '')]) {
      for (const pattern of CODE_PATTERNS) {
        for (const match of variant.match(pattern) ?? []) found.add(match);
      }
    }
  }
  return [...found];
};

@Injectable()
export class SepayService {
  private readonly logger = new Logger(SepayService.name);

  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
    private subscriptions: SubscriptionsService,
    private hearts: HeartsService,
    private addons: AddonsService,
  ) {}

  /** SePay (xac thuc "API Key") gui header `Authorization: Apikey <key>` */
  verifyApiKey(authorization: string | undefined) {
    const key = this.config.get<string>('SEPAY_WEBHOOK_API_KEY');
    if (!key) throw new ServiceUnavailableException('Chưa cấu hình SEPAY_WEBHOOK_API_KEY');
    const match = /^Apikey\s+(.+)$/i.exec(authorization?.trim() ?? '');
    const a = Buffer.from(match?.[1] ?? '');
    const b = Buffer.from(key);
    if (a.length !== b.length || !timingSafeEqual(a, b)) throw new UnauthorizedException('API key không hợp lệ');
  }

  async handle(payload: SepayWebhookPayload) {
    // Chi xu ly tien vao; tien ra bo qua (van tra success de SePay khong gui lai)
    if (String(payload.transferType ?? '').toLowerCase() !== 'in') return { success: true, ignored: true };

    const txnId = String(payload.id ?? '').trim();
    const amount = Math.round(Number(payload.transferAmount));
    if (!txnId || !Number.isFinite(amount) || amount <= 0) {
      this.logger.warn(`SePay webhook thieu id/so tien: ${JSON.stringify(payload)}`);
      return { success: true, ignored: true };
    }

    // Chi nhan giao dich vao dung tai khoan nhan tien cua Wedify (neu da cau hinh)
    const ourAccount = this.config.get<string>('PLATFORM_BANK_ACCOUNT');
    if (ourAccount && payload.accountNumber && String(payload.accountNumber) !== ourAccount) {
      this.logger.warn(`SePay giao dich ${txnId} vao tai khoan khac (${payload.accountNumber}), bo qua`);
      return { success: true, ignored: true };
    }

    // Da xu ly xong giao dich nay (SePay gui lai / gui tay) → khong lam lai
    const existing = await this.prisma.bankTransaction.findUnique({
      where: { provider_providerTxnId: { provider: 'sepay', providerTxnId: txnId } },
    });
    if (existing) return { success: true, duplicate: true, status: existing.status };

    const content = String(payload.content ?? '');
    const codes = extractPaymentCodes(payload.code, content, payload.description);

    let status: BankTransactionStatus = BankTransactionStatus.UNMATCHED;
    let matched: { type: 'SUBSCRIPTION' | 'ADDON' | 'HEART_TOPUP'; id: string; code: string } | null = null;
    for (const code of codes) {
      const type = code.startsWith('WDP') ? 'SUBSCRIPTION' : code.startsWith(ADDON_CODE_PREFIX) ? 'ADDON' : 'HEART_TOPUP';
      // Moi buoc settle tu idempotent (khoa theo trang thai don) nen goi lai an toan khi SePay gui dong thoi
      const result: BankSettleResult =
        type === 'SUBSCRIPTION'
          ? await this.subscriptions.settleFromBankTransfer(code, amount)
          : type === 'ADDON'
            ? await this.addons.settleFromBankTransfer(code, amount)
            : await this.hearts.settleTopupFromBankTransfer(code, amount);
      if (result.status === 'NOT_FOUND') continue;
      status = BankTransactionStatus[result.status];
      matched = { type, id: result.id, code };
      break;
    }

    if (status !== BankTransactionStatus.MATCHED && status !== BankTransactionStatus.ALREADY_PAID) {
      this.logger.warn(`SePay giao dich ${txnId} (${amount}đ, "${content}") can doi soat: ${status}`);
    }

    await this.prisma.bankTransaction.upsert({
      where: { provider_providerTxnId: { provider: 'sepay', providerTxnId: txnId } },
      update: {},
      create: {
        provider: 'sepay',
        providerTxnId: txnId,
        gateway: payload.gateway ?? null,
        accountNumber: payload.accountNumber ? String(payload.accountNumber) : null,
        amount,
        content,
        referenceCode: payload.referenceCode ?? null,
        transactionDate: payload.transactionDate ?? null,
        paymentCode: matched?.code ?? codes[0] ?? null,
        matchedType: matched?.type ?? null,
        matchedId: matched?.id ?? null,
        status,
      },
    });

    return { success: true, status };
  }
}
