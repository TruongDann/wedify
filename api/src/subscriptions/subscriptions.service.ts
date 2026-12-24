import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NotificationType, PaymentStatus, PlanTier, Prisma } from '@prisma/client';
import { createHmac, randomBytes, timingSafeEqual } from 'crypto';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';

/** Ket qua doi soat mot khoan tien vao voi don (goi / nap tim) */
export type BankSettleResult =
  | { status: 'NOT_FOUND' }
  | { status: 'MATCHED' | 'ALREADY_PAID' | 'UNDERPAID' | 'NEEDS_REVIEW'; id: string };

const TIER_ORDER: PlanTier[] = [PlanTier.FREE, PlanTier.BASIC, PlanTier.PREMIUM];
// Don cho thanh toan cu hon thoi gian nay thi tao don moi (ma chuyen khoan moi)
const PENDING_REUSE_MS = 24 * 60 * 60 * 1000;

const addMonths = (date: Date, months: number) => {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
};

/**
 * Dang ky / nang cap goi bang chuyen khoan (cung mo hinh voi nap tim o HeartsService):
 *  1. POST /subscriptions/checkout  → tao Subscription PENDING + ma chuyen khoan + QR VietQR.
 *  2. Ngan hang / cong thanh toan goi webhook (HMAC) → settle(): danh dau PAID, gan goi cho user.
 *     Moi truong thu nghiem co sandbox-confirm de tu xac nhan.
 *  3. Frontend hoi GET /subscriptions/:id de biet da thanh toan chua.
 */
@Injectable()
export class SubscriptionsService {
  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
    private notifications: NotificationsService,
  ) {}

  get sandboxEnabled() {
    return this.config.get('NODE_ENV') !== 'production' || this.config.get('PAYMENT_SANDBOX') === 'true';
  }

  private bankInfo() {
    const bankName = this.config.get<string>('PLATFORM_BANK_NAME');
    const accountNumber = this.config.get<string>('PLATFORM_BANK_ACCOUNT');
    const accountHolder = this.config.get<string>('PLATFORM_BANK_HOLDER');
    return bankName && accountNumber ? { bankName, accountNumber, accountHolder: accountHolder ?? null } : null;
  }

  /**
   * Thong tin thanh toan cho mot don chuyen khoan: tai khoan nhan, QR VietQR, co bat che do thu nghiem khong.
   * Dung chung cho don goi va don Add-on.
   */
  paymentInfo(amount: number, paymentCode: string | null) {
    const bank = this.bankInfo();
    return {
      bank,
      qrUrl:
        bank && paymentCode
          ? `https://img.vietqr.io/image/${encodeURIComponent(bank.bankName)}-${encodeURIComponent(bank.accountNumber)}-compact2.png?amount=${amount}&addInfo=${paymentCode}&accountName=${encodeURIComponent(bank.accountHolder ?? '')}`
          : null,
      sandbox: this.sandboxEnabled,
    };
  }

  private withPayment<T extends { amountPaid: number; paymentCode: string | null }>(sub: T) {
    return { ...sub, ...this.paymentInfo(sub.amountPaid, sub.paymentCode) };
  }

  /** Goi dang hieu luc cua user (goi tra phi het han thi coi nhu FREE) */
  private activeTier(user: { planExpiresAt: Date | null; plan: { tier: PlanTier } | null }) {
    const tier = user.plan?.tier ?? PlanTier.FREE;
    if (tier !== PlanTier.FREE && user.planExpiresAt && user.planExpiresAt < new Date()) return PlanTier.FREE;
    return tier;
  }

  async createCheckout(userId: string, tier: PlanTier) {
    if (tier === PlanTier.FREE) throw new BadRequestException('Gói Free không cần thanh toán');

    const [plan, user] = await Promise.all([
      this.prisma.plan.findUnique({ where: { tier } }),
      this.prisma.user.findUniqueOrThrow({ where: { id: userId }, include: { plan: true } }),
    ]);
    if (!plan) throw new NotFoundException('Không tìm thấy gói dịch vụ');
    if (plan.price <= 0) throw new BadRequestException('Gói này không cần thanh toán');

    // Khong cho mua goi thap hon khi goi hien tai con han (mua cung goi = gia han)
    const current = this.activeTier(user);
    if (TIER_ORDER.indexOf(tier) < TIER_ORDER.indexOf(current)) {
      throw new BadRequestException(`Bạn đang dùng gói ${user.plan?.name ?? current}, không thể chuyển xuống gói thấp hơn khi gói còn hạn`);
    }

    // Dung lai don dang cho cung goi, cung gia (tranh tao nhieu ma chuyen khoan khi bam lai)
    const pending = await this.prisma.subscription.findFirst({
      where: {
        userId,
        planId: plan.id,
        paymentStatus: PaymentStatus.PENDING,
        amountPaid: plan.price,
        paymentCode: { not: null },
        createdAt: { gte: new Date(Date.now() - PENDING_REUSE_MS) },
      },
      include: { plan: true },
      orderBy: { createdAt: 'desc' },
    });
    if (pending) return this.withPayment(pending);

    const now = new Date();
    const sub = await this.prisma.subscription.create({
      data: {
        userId,
        planId: plan.id,
        amountPaid: plan.price,
        paymentStatus: PaymentStatus.PENDING,
        paymentCode: `WDP${randomBytes(4).toString('hex').toUpperCase()}`,
        startedAt: now,
        // Tam tinh; ngay het han that duoc tinh lai luc thanh toan (settle)
        expiresAt: addMonths(now, plan.storageDurationMonths || 12),
      },
      include: { plan: true },
    });
    return this.withPayment(sub);
  }

  listMine(userId: string) {
    return this.prisma.subscription.findMany({
      where: { userId },
      include: { plan: true },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async findMine(userId: string, id: string) {
    const sub = await this.prisma.subscription.findFirst({ where: { id, userId }, include: { plan: true } });
    if (!sub) throw new NotFoundException('Không tìm thấy đơn đăng ký');
    return this.withPayment(sub);
  }

  async cancelMine(userId: string, id: string) {
    const cancelled = await this.prisma.subscription.updateMany({
      where: { id, userId, paymentStatus: PaymentStatus.PENDING },
      data: { paymentStatus: PaymentStatus.FAILED },
    });
    if (cancelled.count === 0) throw new BadRequestException('Đơn đã được thanh toán hoặc không còn chờ thanh toán');
    return { ok: true };
  }

  /**
   * Xac nhan thanh toan - CHI MOT LAN: updateMany co dieu kien PENDING lam khoa idempotent
   * (webhook goi lap lai khong gia han lan 2). Gia han noi tiep neu dang dung cung goi con han.
   */
  private async settle(
    where: Prisma.SubscriptionWhereInput,
    claimable: PaymentStatus[] = [PaymentStatus.PENDING],
  ) {
    return this.prisma.$transaction(async (tx) => {
      const found = await tx.subscription.findFirst({ where, include: { plan: true, user: true } });
      if (!found) throw new NotFoundException('Không tìm thấy đơn đăng ký');
      const { user, ...sub } = found;

      const now = new Date();
      const sameTierActive =
        user.planId === sub.planId && user.planExpiresAt !== null && user.planExpiresAt > now;
      const startedAt = sameTierActive ? user.planExpiresAt! : now;
      const months = sub.plan.storageDurationMonths || 12;
      const expiresAt = addMonths(startedAt, months);

      const claimed = await tx.subscription.updateMany({
        where: { id: sub.id, paymentStatus: { in: claimable } },
        data: { paymentStatus: PaymentStatus.PAID, paidAt: now, startedAt, expiresAt },
      });
      if (claimed.count === 0) return { subscription: sub, alreadyPaid: true };

      await tx.user.update({
        where: { id: sub.userId },
        data: { planId: sub.planId, planExpiresAt: expiresAt },
      });
      await this.notifications.create(
        {
          userId: sub.userId,
          type: NotificationType.PAYMENT,
          title: `Đã kích hoạt gói ${sub.plan.name}`,
          body: `Gói có hiệu lực đến ${expiresAt.toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}.`,
          link: '/dashboard/plan',
          refId: sub.id,
        },
        tx,
      );
      return {
        subscription: { ...sub, paymentStatus: PaymentStatus.PAID, paidAt: now, startedAt, expiresAt },
        alreadyPaid: false,
      };
    });
  }

  // CHI cho moi truong thu nghiem: tu xac nhan khi chua noi cong thanh toan that.
  async sandboxConfirm(userId: string, id: string) {
    if (!this.sandboxEnabled) throw new ForbiddenException('Chế độ thanh toán thử nghiệm đã tắt');
    return this.settle({ id, userId });
  }

  // Webhook tu ngan hang / cong thanh toan. Bat buoc cau hinh PAYMENT_WEBHOOK_SECRET.
  async handleWebhook(payload: { paymentCode: string; amount: number; signature: string }) {
    const secret = this.config.get<string>('PAYMENT_WEBHOOK_SECRET');
    if (!secret) throw new ServiceUnavailableException('Chưa cấu hình PAYMENT_WEBHOOK_SECRET');

    const expected = createHmac('sha256', secret)
      .update(JSON.stringify({ paymentCode: payload.paymentCode, amount: payload.amount }))
      .digest('hex');
    const a = Buffer.from(expected);
    const b = Buffer.from(String(payload.signature));
    if (a.length !== b.length || !timingSafeEqual(a, b)) {
      throw new ForbiddenException('Chữ ký không hợp lệ');
    }

    const sub = await this.prisma.subscription.findUnique({ where: { paymentCode: payload.paymentCode } });
    if (!sub) throw new NotFoundException('Không tìm thấy đơn đăng ký');
    if (sub.paymentStatus === PaymentStatus.FAILED || sub.paymentStatus === PaymentStatus.REFUNDED) {
      throw new BadRequestException('Đơn đăng ký đã huỷ, cần đối soát thủ công');
    }
    if (payload.amount < sub.amountPaid) throw new BadRequestException('Số tiền thanh toán không đủ');
    return this.settle({ id: sub.id });
  }

  /**
   * Tien da vao tai khoan (SePay bao) → kich hoat goi theo ma chuyen khoan.
   * Don da huy (FAILED) van kich hoat: khach da that su tra tien. Hoan tien (REFUNDED) → doi soat tay.
   */
  async settleFromBankTransfer(paymentCode: string, amount: number): Promise<BankSettleResult> {
    const sub = await this.prisma.subscription.findUnique({ where: { paymentCode } });
    if (!sub) return { status: 'NOT_FOUND' };
    if (sub.paymentStatus === PaymentStatus.REFUNDED) return { status: 'NEEDS_REVIEW', id: sub.id };
    if (amount < sub.amountPaid) return { status: 'UNDERPAID', id: sub.id };
    const result = await this.settle({ id: sub.id }, [PaymentStatus.PENDING, PaymentStatus.FAILED]);
    return { status: result.alreadyPaid ? 'ALREADY_PAID' : 'MATCHED', id: sub.id };
  }

  // ---- Quan tri -----------------------------------------------------------------------------

  /** Admin xac nhan da nhan tien: cung luong voi chuyen khoan tu dong, ke ca don khach da huy. */
  async confirmByAdmin(id: string) {
    const result = await this.settle({ id }, [PaymentStatus.PENDING, PaymentStatus.FAILED]);
    if (result.alreadyPaid) throw new BadRequestException('Đơn này không còn chờ thanh toán');
    return result.subscription;
  }

  /**
   * Danh dau da hoan tien (tien do Admin tu chuyen lai) va rut lai thoi han goi don nay da cong:
   * con han cua lan mua truoc thi giu, het thi ve goi khac con han hoac FREE.
   */
  async refundByAdmin(id: string) {
    return this.prisma.$transaction(async (tx) => {
      const sub = await tx.subscription.findUnique({ where: { id }, include: { plan: true, user: true } });
      if (!sub) throw new NotFoundException('Không tìm thấy đơn đăng ký');
      const claimed = await tx.subscription.updateMany({
        where: { id, paymentStatus: PaymentStatus.PAID },
        data: { paymentStatus: PaymentStatus.REFUNDED },
      });
      if (claimed.count === 0) throw new BadRequestException('Chỉ hoàn tiền được đơn đã thanh toán');

      const now = new Date();
      const { user } = sub;
      if (user.planId === sub.planId && user.planExpiresAt && user.planExpiresAt > now) {
        const remaining = new Date(user.planExpiresAt.getTime() - (sub.expiresAt.getTime() - sub.startedAt.getTime()));
        let next: { planId: string | null; planExpiresAt: Date | null } = { planId: sub.planId, planExpiresAt: remaining };
        if (remaining <= now) {
          const other = await tx.subscription.findFirst({
            where: { userId: user.id, id: { not: id }, paymentStatus: PaymentStatus.PAID, expiresAt: { gt: now } },
            orderBy: [{ plan: { price: 'desc' } }, { expiresAt: 'desc' }],
          });
          const free = await tx.plan.findUnique({ where: { tier: PlanTier.FREE } });
          next = other
            ? { planId: other.planId, planExpiresAt: other.expiresAt }
            : { planId: free?.id ?? null, planExpiresAt: null };
        }
        await tx.user.update({ where: { id: user.id }, data: next });
      }
      await this.notifications.create(
        {
          userId: user.id,
          type: NotificationType.PAYMENT,
          title: `Đơn gói ${sub.plan.name} đã được hoàn tiền`,
          body: 'Thời hạn gói đã được cập nhật lại theo đơn hoàn tiền.',
          link: '/dashboard/plan',
          refId: sub.id,
        },
        tx,
      );
      return { id, paymentStatus: PaymentStatus.REFUNDED };
    });
  }

  /**
   * Admin tang / doi goi khong thu tien: tao don 0đ de co lich su, cong noi tiep neu dang dung cung goi con han.
   * FREE = go goi tra phi ngay.
   */
  async grantByAdmin(userId: string, tier: PlanTier, months = 12) {
    const [plan, user] = await Promise.all([
      this.prisma.plan.findUnique({ where: { tier } }),
      this.prisma.user.findUnique({ where: { id: userId } }),
    ]);
    if (!plan) throw new NotFoundException('Không tìm thấy gói dịch vụ');
    if (!user) throw new NotFoundException('Không tìm thấy người dùng');

    if (tier === PlanTier.FREE) {
      await this.prisma.user.update({ where: { id: userId }, data: { planId: plan.id, planExpiresAt: null } });
      return { tier, planExpiresAt: null };
    }

    const now = new Date();
    const renews = user.planId === plan.id && user.planExpiresAt !== null && user.planExpiresAt > now;
    const startedAt = renews ? user.planExpiresAt! : now;
    const expiresAt = addMonths(startedAt, months);
    await this.prisma.$transaction(async (tx) => {
      const sub = await tx.subscription.create({
        data: { userId, planId: plan.id, amountPaid: 0, paymentStatus: PaymentStatus.PAID, paidAt: now, startedAt, expiresAt },
      });
      await tx.user.update({ where: { id: userId }, data: { planId: plan.id, planExpiresAt: expiresAt } });
      await this.notifications.create(
        {
          userId,
          type: NotificationType.PAYMENT,
          title: `Bạn được tặng gói ${plan.name}`,
          body: `Gói có hiệu lực đến ${expiresAt.toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })}.`,
          link: '/dashboard/plan',
          refId: sub.id,
        },
        tx,
      );
    });
    return { tier, planExpiresAt: expiresAt };
  }

  /** Goi tra phi het han → chuyen ve FREE (goi khi doc thong tin user) */
  async expireIfNeeded(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId }, include: { plan: true } });
    if (!user || this.activeTier(user) === (user.plan?.tier ?? PlanTier.FREE)) return;
    const free = await this.prisma.plan.findUnique({ where: { tier: PlanTier.FREE } });
    await this.prisma.user.update({ where: { id: userId }, data: { planId: free?.id ?? null, planExpiresAt: null } });
  }
}
