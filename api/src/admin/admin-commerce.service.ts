import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { AddonKind, BankTransactionStatus, HeartTopupStatus, PaymentStatus, Prisma } from '@prisma/client';
import { AddonsService, ADDON_CODE_PREFIX } from '../addons/addons.service';
import { HeartsService } from '../hearts/hearts.service';
import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
import { CreateAddonDto, UpdateAddonDto, UpdateGiftItemDto } from './dto/admin-commerce.dto';

export const PAGE_SIZE = 20;
export const pageArgs = (page: number) => ({ skip: (page - 1) * PAGE_SIZE, take: PAGE_SIZE });
export const adminUserSelect = { select: { id: true, email: true, name: true } } as const;

/** Bộ lọc nhận từ query: giá trị lạ thì coi như không lọc, không để Prisma báo lỗi 500 */
export const oneOf = <T extends string>(values: Record<string, T>, value?: string): T | undefined =>
  Object.values(values).find((item) => item === value);

/** Giao dịch còn phải đối soát tay: không khớp đơn, thiếu tiền hoặc đơn đã hoàn, và chưa ai xử lý */
export const NEEDS_RECONCILE: Prisma.BankTransactionWhereInput = {
  resolvedAt: null,
  status: {
    in: [BankTransactionStatus.UNMATCHED, BankTransactionStatus.UNDERPAID, BankTransactionStatus.NEEDS_REVIEW],
  },
};

type OrderType = 'SUBSCRIPTION' | 'ADDON' | 'HEART_TOPUP';

/** Đơn hàng, đối soát chuyển khoản và danh mục bán (Add-on, quà tim) cho trang quản trị. */
@Injectable()
export class AdminCommerceService {
  constructor(
    private prisma: PrismaService,
    private subscriptionsService: SubscriptionsService,
    private addonsService: AddonsService,
    private heartsService: HeartsService,
  ) {}

  // ---- Don hang -----------------------------------------------------------------------------

  private orderSearch(search?: string) {
    const q = search?.trim();
    if (!q) return {};
    return {
      OR: [
        { paymentCode: { contains: q } },
        { user: { email: { contains: q } } },
        { user: { name: { contains: q } } },
      ],
    };
  }

  async subscriptions(options: { status?: string; search?: string; page: number }) {
    const status = oneOf(PaymentStatus, options.status);
    const where: Prisma.SubscriptionWhereInput = {
      ...(status ? { paymentStatus: status } : {}),
      ...this.orderSearch(options.search),
    };
    const [items, total] = await Promise.all([
      this.prisma.subscription.findMany({
        where,
        ...pageArgs(options.page),
        orderBy: { createdAt: 'desc' },
        include: { user: adminUserSelect, plan: { select: { tier: true, name: true } } },
      }),
      this.prisma.subscription.count({ where }),
    ]);
    return { items, total, page: options.page, pageSize: PAGE_SIZE };
  }

  async addonPurchases(options: { status?: string; search?: string; page: number }) {
    const status = oneOf(PaymentStatus, options.status);
    const where: Prisma.AddonPurchaseWhereInput = {
      ...(status ? { paymentStatus: status } : {}),
      ...this.orderSearch(options.search),
    };
    const [items, total] = await Promise.all([
      this.prisma.addonPurchase.findMany({
        where,
        ...pageArgs(options.page),
        orderBy: { createdAt: 'desc' },
        include: { user: adminUserSelect, ledScreen: { select: { title: true } } },
      }),
      this.prisma.addonPurchase.count({ where }),
    ]);
    return { items, total, page: options.page, pageSize: PAGE_SIZE };
  }

  async heartTopups(options: { status?: string; search?: string; page: number }) {
    const status = oneOf(HeartTopupStatus, options.status);
    const where: Prisma.HeartTopupWhereInput = {
      ...(status ? { status } : {}),
      ...this.orderSearch(options.search),
    };
    const [items, total] = await Promise.all([
      this.prisma.heartTopup.findMany({
        where,
        ...pageArgs(options.page),
        orderBy: { createdAt: 'desc' },
        include: { user: adminUserSelect },
      }),
      this.prisma.heartTopup.count({ where }),
    ]);
    return { items, total, page: options.page, pageSize: PAGE_SIZE };
  }

  // ---- Doi soat chuyen khoan ----------------------------------------------------------------

  async transactions(options: { view?: string; search?: string; page: number }) {
    const q = options.search?.trim();
    const where: Prisma.BankTransactionWhereInput = {
      ...(options.view === 'pending' ? NEEDS_RECONCILE : {}),
      ...(options.view === 'matched'
        ? { status: { in: [BankTransactionStatus.MATCHED, BankTransactionStatus.ALREADY_PAID] } }
        : {}),
      ...(options.view === 'resolved' ? { resolvedAt: { not: null } } : {}),
      ...(q ? { OR: [{ content: { contains: q } }, { paymentCode: { contains: q } }, { referenceCode: { contains: q } }] } : {}),
    };
    const [items, total, pending] = await Promise.all([
      this.prisma.bankTransaction.findMany({ where, ...pageArgs(options.page), orderBy: { createdAt: 'desc' } }),
      this.prisma.bankTransaction.count({ where }),
      this.prisma.bankTransaction.count({ where: NEEDS_RECONCILE }),
    ]);
    return { items, total, page: options.page, pageSize: PAGE_SIZE, pending };
  }

  private async findOrder(paymentCode: string): Promise<{ type: OrderType; id: string } | null> {
    const where = { paymentCode };
    const select = { id: true };
    if (paymentCode.startsWith('WDP')) {
      const row = await this.prisma.subscription.findUnique({ where, select });
      return row && { type: 'SUBSCRIPTION', id: row.id };
    }
    if (paymentCode.startsWith(ADDON_CODE_PREFIX)) {
      const row = await this.prisma.addonPurchase.findUnique({ where, select });
      return row && { type: 'ADDON', id: row.id };
    }
    const row = await this.prisma.heartTopup.findUnique({ where, select });
    return row && { type: 'HEART_TOPUP', id: row.id };
  }

  /** Giao dịch còn chờ đối soát; đã xử lý rồi thì báo lỗi để không gán hai lần */
  private async pendingTransaction(id: string) {
    const transaction = await this.prisma.bankTransaction.findUnique({ where: { id } });
    if (!transaction) throw new NotFoundException('Không tìm thấy giao dịch');
    const open = await this.prisma.bankTransaction.count({ where: { AND: [{ id }, NEEDS_RECONCILE] } });
    if (!open) throw new BadRequestException('Giao dịch này đã được xử lý');
    return transaction;
  }

  /**
   * Gán giao dịch vào đơn theo mã: xác nhận đơn (chỉ một lần, nhờ khoá trạng thái của từng service) rồi mới đóng
   * giao dịch. Admin là người quyết định nên không so số tiền.
   */
  async matchTransaction(id: string, paymentCode: string) {
    await this.pendingTransaction(id);
    const order = await this.findOrder(paymentCode);
    if (!order) throw new NotFoundException(`Không có đơn nào mang mã ${paymentCode}`);
    await this.confirmOrder(order.type, order.id);
    return this.prisma.bankTransaction.update({
      where: { id },
      data: {
        status: BankTransactionStatus.MATCHED,
        paymentCode,
        matchedType: order.type,
        matchedId: order.id,
        resolvedAt: new Date(),
        resolvedNote: `Gán tay vào đơn ${paymentCode}`,
      },
    });
  }

  async resolveTransaction(id: string, note: string) {
    await this.pendingTransaction(id);
    return this.prisma.bankTransaction.update({ where: { id }, data: { resolvedAt: new Date(), resolvedNote: note } });
  }

  confirmOrder(type: OrderType, id: string): Promise<unknown> {
    if (type === 'SUBSCRIPTION') return this.subscriptionsService.confirmByAdmin(id);
    if (type === 'ADDON') return this.addonsService.confirmByAdmin(id);
    return this.heartsService.confirmTopupByAdmin(id);
  }

  // ---- Danh muc Add-on ----------------------------------------------------------------------

  async addons() {
    const [addons, sold] = await Promise.all([
      this.prisma.addon.findMany({ orderBy: [{ kind: 'asc' }, { sortOrder: 'asc' }] }),
      this.prisma.addonPurchase.groupBy({
        by: ['addonId'],
        where: { paymentStatus: PaymentStatus.PAID },
        _count: { _all: true },
        _sum: { price: true },
      }),
    ]);
    const stats = new Map(sold.map((row) => [row.addonId, row]));
    return addons.map((addon) => ({
      ...addon,
      soldCount: stats.get(addon.id)?._count._all ?? 0,
      revenue: stats.get(addon.id)?._sum.price ?? 0,
    }));
  }

  async createAddon(dto: CreateAddonDto) {
    const isUpgrade = dto.kind === AddonKind.VIDEO_UPGRADE || dto.kind === AddonKind.LED_UPGRADE;
    if (isUpgrade) throw new BadRequestException('Mỗi loại nâng cấp lẻ chỉ có một mức, hãy sửa mức đang có');
    const code = `${dto.kind.toLowerCase().replace('_', '-')}-${dto.amount}`;
    if (await this.prisma.addon.count({ where: { OR: [{ code }, { kind: dto.kind, amount: dto.amount }] } })) {
      throw new ConflictException('Đã có mức này, hãy sửa mức đang có');
    }
    return this.prisma.addon.create({ data: { ...dto, badge: dto.badge || null, code } });
  }

  /** Đổi giá / nhãn / thứ tự / bật tắt. Loại và số lượng giữ nguyên vì `code` gắn với chúng; đơn cũ giữ giá lúc mua. */
  async updateAddon(id: string, dto: UpdateAddonDto) {
    if (!(await this.prisma.addon.count({ where: { id } }))) throw new NotFoundException('Không tìm thấy mức mua thêm');
    return this.prisma.addon.update({
      where: { id },
      data: {
        price: dto.price,
        sortOrder: dto.sortOrder,
        isActive: dto.isActive,
        ...(dto.badge !== undefined ? { badge: dto.badge || null } : {}),
      },
    });
  }

  // ---- Qua tang bang tim --------------------------------------------------------------------

  async giftItems() {
    const items = await this.prisma.giftItem.findMany({
      orderBy: { sortOrder: 'asc' },
      include: { _count: { select: { gifts: true } } },
    });
    return items;
  }

  async updateGiftItem(id: string, dto: UpdateGiftItemDto) {
    if (!(await this.prisma.giftItem.count({ where: { id } }))) throw new NotFoundException('Không tìm thấy quà tặng');
    return this.prisma.giftItem.update({ where: { id }, data: dto, include: { _count: { select: { gifts: true } } } });
  }
}
