import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
} from '@nestjs/common';
import { AddonKind, InvitationStatus, NotificationType, PaymentStatus, PlanTier, Prisma } from '@prisma/client';
import { randomBytes } from 'crypto';
import { formatVnNumber, NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionsService, type BankSettleResult } from '../subscriptions/subscriptions.service';

// Don cho thanh toan cu hon thoi gian nay thi tao don moi (giong don goi)
const PENDING_REUSE_MS = 24 * 60 * 60 * 1000;

/** Ma chuyen khoan don Add-on: WDS + 8 hex. "S" khong phai ky tu hex nen khong lan voi ma nap tim (WD + 10 hex). */
export const ADDON_CODE_PREFIX = 'WDS';

/**
 * Danh muc mac dinh: luc khoi dong nap cac ma con thieu (ma da co giu nguyen gia trong DB).
 * Sua gia / so luong ve sau thi sua trong DB, ngung ban thi dat isActive = false; don cu giu nguyen gia luc mua.
 */
const DEFAULT_ADDONS: Prisma.AddonCreateInput[] = [
  { code: 'views-1000', kind: AddonKind.VIEWS, amount: 1000, price: 29000, sortOrder: 1 },
  { code: 'views-5000', kind: AddonKind.VIEWS, amount: 5000, price: 99000, badge: 'Phổ biến', sortOrder: 2 },
  { code: 'views-20000', kind: AddonKind.VIEWS, amount: 20000, price: 299000, badge: 'Tiết kiệm', sortOrder: 3 },
  { code: 'images-20', kind: AddonKind.IMAGES, amount: 20, price: 29000, sortOrder: 1 },
  { code: 'images-50', kind: AddonKind.IMAGES, amount: 50, price: 59000, badge: 'Phổ biến', sortOrder: 2 },
  { code: 'images-100', kind: AddonKind.IMAGES, amount: 100, price: 99000, badge: 'Tiết kiệm', sortOrder: 3 },
  { code: 'invitations-1', kind: AddonKind.INVITATIONS, amount: 1, price: 49000, sortOrder: 1 },
  { code: 'invitations-3', kind: AddonKind.INVITATIONS, amount: 3, price: 119000, badge: 'Phổ biến', sortOrder: 2 },
  { code: 'invitations-5', kind: AddonKind.INVITATIONS, amount: 5, price: 179000, badge: 'Tiết kiệm', sortOrder: 3 },
  { code: 'months-6', kind: AddonKind.MONTHS, amount: 6, price: 49000, sortOrder: 1 },
  { code: 'months-12', kind: AddonKind.MONTHS, amount: 12, price: 89000, badge: 'Phổ biến', sortOrder: 2 },
  { code: 'months-24', kind: AddonKind.MONTHS, amount: 24, price: 149000, badge: 'Tiết kiệm', sortOrder: 3 },
  { code: 'video-upgrade', kind: AddonKind.VIDEO_UPGRADE, amount: 1, price: 29000, sortOrder: 1 },
  { code: 'led-upgrade', kind: AddonKind.LED_UPGRADE, amount: 1, price: 29000, sortOrder: 1 },
];

const KIND_ORDER: AddonKind[] = [
  AddonKind.VIEWS,
  AddonKind.IMAGES,
  AddonKind.INVITATIONS,
  AddonKind.MONTHS,
  AddonKind.VIDEO_UPGRADE,
  AddonKind.LED_UPGRADE,
];

/** Add-on ap vao dung mot ban trong led_screens: loai ban, ten goi va trang quan ly */
const LED_UPGRADES: Partial<Record<AddonKind, { kind: string; noun: string; link: string }>> = {
  VIDEO_UPGRADE: { kind: 'video', noun: 'video', link: '/dashboard/videos' },
  LED_UPGRADE: { kind: 'led', noun: 'màn hình', link: '/dashboard/led' },
};

const addMonths = (date: Date, months: number) => {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return d;
};

/**
 * Cua hang Add-on: mua them luot xem, anh moi thiep, so thiep, thoi han.
 * Luong thanh toan giong goi: tao don PENDING + ma chuyen khoan → SePay / sandbox xac nhan → settle() cong han muc.
 */
const ADDON_UNIT: Record<AddonKind, string> = {
  VIEWS: 'lượt xem',
  IMAGES: 'ảnh mỗi thiệp',
  INVITATIONS: 'thiệp',
  MONTHS: 'tháng',
  VIDEO_UPGRADE: 'video',
  LED_UPGRADE: 'màn hình',
};

@Injectable()
export class AddonsService implements OnModuleInit {
  private readonly logger = new Logger(AddonsService.name);

  constructor(
    private prisma: PrismaService,
    private subscriptions: SubscriptionsService,
    private notifications: NotificationsService,
  ) {}

  async onModuleInit() {
    try {
      const { count } = await this.prisma.addon.createMany({ data: DEFAULT_ADDONS, skipDuplicates: true });
      if (count > 0) this.logger.log(`Da nap ${count} Add-on mac dinh`);
    } catch (error) {
      // Bang chua duoc tao (chua migrate) thi bo qua, khong lam sap API
      this.logger.warn(`Khong nap duoc Add-on mac dinh: ${(error as Error).message}`);
    }
  }

  async list() {
    const addons = await this.prisma.addon.findMany({ where: { isActive: true }, orderBy: { sortOrder: 'asc' } });
    return addons.sort((a, b) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) || a.sortOrder - b.sortOrder);
  }

  private withPayment<T extends { price: number; paymentCode: string | null }>(purchase: T) {
    return { ...purchase, ...this.subscriptions.paymentInfo(purchase.price, purchase.paymentCode) };
  }

  /** Ban can nang cap phai la cua nguoi mua, dung loai va chua nang cap */
  private async upgradeTarget(userId: string, addonKind: AddonKind, ledScreenId?: string): Promise<string | null> {
    const upgrade = LED_UPGRADES[addonKind];
    if (!upgrade) return null;
    if (!ledScreenId) throw new BadRequestException(`Hãy chọn ${upgrade.noun} cần nâng cấp`);
    const screen = await this.prisma.ledScreen.findFirst({
      where: { id: ledScreenId, userId, kind: upgrade.kind },
      select: { upgradedAt: true },
    });
    if (!screen) throw new NotFoundException(`Không tìm thấy ${upgrade.noun} cần nâng cấp`);
    if (screen.upgradedAt) throw new BadRequestException(`Bản này đã được nâng cấp`);
    return ledScreenId;
  }

  async createCheckout(userId: string, addonId: string, targetId?: string) {
    const addon = await this.prisma.addon.findUnique({ where: { id: addonId } });
    if (!addon || !addon.isActive) throw new NotFoundException('Không tìm thấy gói mua thêm');
    const ledScreenId = await this.upgradeTarget(userId, addon.kind, targetId);

    // Bam lai cung mot Add-on trong 24 gio → dung lai don dang cho (khong sinh nhieu ma chuyen khoan)
    const pending = await this.prisma.addonPurchase.findFirst({
      where: {
        userId,
        addonId,
        ledScreenId,
        price: addon.price,
        paymentStatus: PaymentStatus.PENDING,
        createdAt: { gte: new Date(Date.now() - PENDING_REUSE_MS) },
      },
      include: { addon: true },
      orderBy: { createdAt: 'desc' },
    });
    if (pending) return this.withPayment(pending);

    const purchase = await this.prisma.addonPurchase.create({
      data: {
        userId,
        addonId,
        ledScreenId,
        kind: addon.kind,
        amount: addon.amount,
        price: addon.price,
        paymentCode: `${ADDON_CODE_PREFIX}${randomBytes(4).toString('hex').toUpperCase()}`,
      },
      include: { addon: true },
    });
    return this.withPayment(purchase);
  }

  listMine(userId: string) {
    return this.prisma.addonPurchase.findMany({
      where: { userId },
      include: { addon: true, ledScreen: { select: { title: true } } },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async findMine(userId: string, id: string) {
    const purchase = await this.prisma.addonPurchase.findFirst({ where: { id, userId }, include: { addon: true } });
    if (!purchase) throw new NotFoundException('Không tìm thấy đơn mua thêm');
    return this.withPayment(purchase);
  }

  async cancelMine(userId: string, id: string) {
    const cancelled = await this.prisma.addonPurchase.updateMany({
      where: { id, userId, paymentStatus: PaymentStatus.PENDING },
      data: { paymentStatus: PaymentStatus.FAILED },
    });
    if (cancelled.count === 0) throw new BadRequestException('Đơn đã được thanh toán hoặc không còn chờ thanh toán');
    return { ok: true };
  }

  /**
   * Xac nhan thanh toan va cong han muc - CHI MOT LAN (updateMany co dieu kien trang thai lam khoa).
   * MONTHS: gia han goi tra phi con han, va keo dai han luu cac thiep da dang (tinh tu hom nay neu da het han).
   */
  private async settle(id: string, claimable: PaymentStatus[] = [PaymentStatus.PENDING]) {
    return this.prisma.$transaction(async (tx) => {
      const purchase = await tx.addonPurchase.findUnique({ where: { id }, include: { user: { include: { plan: true } } } });
      if (!purchase) throw new NotFoundException('Không tìm thấy đơn mua thêm');
      const { user, ...rest } = purchase;

      const now = new Date();
      const claimed = await tx.addonPurchase.updateMany({
        where: { id, paymentStatus: { in: claimable } },
        data: { paymentStatus: PaymentStatus.PAID, paidAt: now },
      });
      if (claimed.count === 0) return { purchase: rest, alreadyPaid: true };

      switch (purchase.kind) {
        case AddonKind.VIEWS:
          await tx.user.update({ where: { id: user.id }, data: { bonusViews: { increment: purchase.amount } } });
          break;
        case AddonKind.IMAGES:
          await tx.user.update({ where: { id: user.id }, data: { bonusImages: { increment: purchase.amount } } });
          break;
        case AddonKind.INVITATIONS:
          await tx.user.update({ where: { id: user.id }, data: { bonusInvitations: { increment: purchase.amount } } });
          break;
        case AddonKind.MONTHS: {
          const paidActive =
            user.plan && user.plan.tier !== PlanTier.FREE && user.planExpiresAt && user.planExpiresAt > now;
          if (paidActive) {
            await tx.user.update({
              where: { id: user.id },
              data: { planExpiresAt: addMonths(user.planExpiresAt!, purchase.amount) },
            });
          }
          const published = await tx.invitation.findMany({
            where: { userId: user.id, status: InvitationStatus.PUBLISHED, expiresAt: { not: null } },
            select: { id: true, expiresAt: true },
          });
          for (const invitation of published) {
            const from = invitation.expiresAt! > now ? invitation.expiresAt! : now;
            await tx.invitation.update({
              where: { id: invitation.id },
              data: { expiresAt: addMonths(from, purchase.amount) },
            });
          }
          break;
        }
        case AddonKind.VIDEO_UPGRADE:
        case AddonKind.LED_UPGRADE:
          if (purchase.ledScreenId) {
            // Khong dung Prisma @updatedAt: nang cap khong phai la sua noi dung, man dang chieu khong can tai lai
            await tx.$executeRaw`UPDATE led_screens SET upgradedAt = ${now} WHERE id = ${purchase.ledScreenId} AND upgradedAt IS NULL`;
          }
          break;
      }
      const upgrade = LED_UPGRADES[purchase.kind];
      const upgraded = purchase.ledScreenId
        ? await tx.ledScreen.findUnique({ where: { id: purchase.ledScreenId }, select: { title: true } })
        : null;
      await this.notifications.create(
        {
          userId: user.id,
          type: NotificationType.PAYMENT,
          title: upgrade ? `Đã nâng cấp ${upgrade.noun}` : `Đã cộng ${formatVnNumber(purchase.amount)} ${ADDON_UNIT[purchase.kind]}`,
          body: upgrade
            ? `${upgraded ? `"${upgraded.title}"` : 'Bản này'} không còn tính vào hạn mức ${upgrade.noun} của gói.`
            : purchase.kind === AddonKind.MONTHS
              ? `Gói đang dùng và các thiệp đã đăng được gia hạn thêm ${purchase.amount} tháng.`
              : 'Hạn mức mới đã được cộng vào tài khoản của bạn.',
          link: upgrade?.link ?? '/dashboard/addons',
          refId: purchase.id,
        },
        tx,
      );
      return { purchase: { ...rest, paymentStatus: PaymentStatus.PAID, paidAt: now }, alreadyPaid: false };
    });
  }

  // CHI cho moi truong thu nghiem: tu xac nhan khi chua noi cong thanh toan that.
  async sandboxConfirm(userId: string, id: string) {
    if (!this.subscriptions.sandboxEnabled) throw new ForbiddenException('Chế độ thanh toán thử nghiệm đã tắt');
    const owned = await this.prisma.addonPurchase.findFirst({ where: { id, userId }, select: { id: true } });
    if (!owned) throw new NotFoundException('Không tìm thấy đơn mua thêm');
    return this.settle(id);
  }

  /** Tien vao tai khoan (SePay) → cong han muc theo ma chuyen khoan. Don da huy van kich hoat vi khach da tra tien. */
  async settleFromBankTransfer(paymentCode: string, amount: number): Promise<BankSettleResult> {
    const purchase = await this.prisma.addonPurchase.findUnique({
      where: { paymentCode },
      include: { ledScreen: { select: { upgradedAt: true } } },
    });
    if (!purchase) return { status: 'NOT_FOUND' };
    if (purchase.paymentStatus === PaymentStatus.REFUNDED) return { status: 'NEEDS_REVIEW', id: purchase.id };
    if (amount < purchase.price) return { status: 'UNDERPAID', id: purchase.id };
    // Khach tra tien cho ban da xoa hoac da nang cap bang don khac: de doi soat tay, khong nuot tien
    const unpaid = purchase.paymentStatus !== PaymentStatus.PAID;
    if (unpaid && LED_UPGRADES[purchase.kind] && (!purchase.ledScreen || purchase.ledScreen.upgradedAt)) {
      return { status: 'NEEDS_REVIEW', id: purchase.id };
    }
    const result = await this.settle(purchase.id, [PaymentStatus.PENDING, PaymentStatus.FAILED]);
    return { status: result.alreadyPaid ? 'ALREADY_PAID' : 'MATCHED', id: purchase.id };
  }

  // ---- Quan tri -----------------------------------------------------------------------------

  /** Admin xac nhan da nhan tien: cung luong cong han muc voi chuyen khoan tu dong. */
  async confirmByAdmin(id: string) {
    const purchase = await this.prisma.addonPurchase.findUnique({
      where: { id },
      include: { ledScreen: { select: { upgradedAt: true } } },
    });
    if (!purchase) throw new NotFoundException('Không tìm thấy đơn mua thêm');
    const upgrade = LED_UPGRADES[purchase.kind];
    if (upgrade && (!purchase.ledScreen || purchase.ledScreen.upgradedAt)) {
      throw new BadRequestException(`Bản ${upgrade.noun} của đơn này đã bị xoá hoặc đã nâng cấp`);
    }
    const result = await this.settle(id, [PaymentStatus.PENDING, PaymentStatus.FAILED]);
    if (result.alreadyPaid) throw new BadRequestException('Đơn này không còn chờ thanh toán');
    return result.purchase;
  }

  /**
   * Danh dau da hoan tien (tien do Admin tu chuyen lai) va rut lai han muc da cong.
   * MONTHS: thoi han da cong vao goi va tung thiep nen giu nguyen, Admin tu chinh neu can.
   */
  async refundByAdmin(id: string) {
    return this.prisma.$transaction(async (tx) => {
      const purchase = await tx.addonPurchase.findUnique({ where: { id }, include: { user: true } });
      if (!purchase) throw new NotFoundException('Không tìm thấy đơn mua thêm');
      const claimed = await tx.addonPurchase.updateMany({
        where: { id, paymentStatus: PaymentStatus.PAID },
        data: { paymentStatus: PaymentStatus.REFUNDED },
      });
      if (claimed.count === 0) throw new BadRequestException('Chỉ hoàn tiền được đơn đã thanh toán');

      const { user, amount } = purchase;
      const take = (current: number) => Math.max(0, current - amount);
      if (purchase.kind === AddonKind.VIEWS) {
        await tx.user.update({ where: { id: user.id }, data: { bonusViews: take(user.bonusViews) } });
      } else if (purchase.kind === AddonKind.IMAGES) {
        await tx.user.update({ where: { id: user.id }, data: { bonusImages: take(user.bonusImages) } });
      } else if (purchase.kind === AddonKind.INVITATIONS) {
        await tx.user.update({ where: { id: user.id }, data: { bonusInvitations: take(user.bonusInvitations) } });
      } else if (LED_UPGRADES[purchase.kind] && purchase.ledScreenId) {
        await tx.$executeRaw`UPDATE led_screens SET upgradedAt = NULL WHERE id = ${purchase.ledScreenId}`;
      }
      await this.notifications.create(
        {
          userId: user.id,
          type: NotificationType.PAYMENT,
          title: `Đơn mua thêm ${formatVnNumber(amount)} ${ADDON_UNIT[purchase.kind]} đã được hoàn tiền`,
          body: purchase.kind === AddonKind.MONTHS ? null : 'Phần hạn mức của đơn này đã được rút lại.',
          link: '/dashboard/addons',
          refId: id,
        },
        tx,
      );
      return { id, paymentStatus: PaymentStatus.REFUNDED };
    });
  }
}
