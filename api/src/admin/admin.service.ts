import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  AffiliateStatus,
  FeedbackStatus,
  GiftType,
  HeartTopupStatus,
  InvitationStatus,
  PaymentStatus,
  Prisma,
  SupportTicketStatus,
  UserRole,
  WithdrawalStatus,
} from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { DELETED_EMAIL_DOMAIN } from '../users/users.service';
import { adminUserSelect, NEEDS_RECONCILE, oneOf, pageArgs, PAGE_SIZE } from './admin-commerce.service';
import { CreateAdminUserDto, UpdateAdminUserDto } from './dto/admin-user.dto';

const DAY_MS = 86_400_000;
/** Giờ Việt Nam (UTC+7, không đổi giờ mùa hè): doanh thu gom theo ngày của người vận hành, không theo múi giờ máy chủ */
const VN_OFFSET_MS = 7 * 3_600_000;
const REVENUE_RANGES = [7, 30, 90];

const vnDay = (date: Date) => new Date(date.getTime() + VN_OFFSET_MS).toISOString().slice(0, 10);

const activeUser: Prisma.UserWhereInput = { email: { not: { endsWith: DELETED_EMAIL_DOMAIN } } };

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private config: ConfigService,
  ) {}

  // ---- Tong quan ----------------------------------------------------------------------------

  /** Doanh thu đã thu trong `days` ngày gần nhất (tính cả hôm nay), theo ngày và theo nguồn, kèm tổng kỳ liền trước. */
  private async revenue(days: number) {
    const now = new Date();
    const startOfToday = new Date(`${vnDay(now)}T00:00:00+07:00`);
    const from = new Date(startOfToday.getTime() - (days - 1) * DAY_MS);
    const previousFrom = new Date(from.getTime() - days * DAY_MS);
    // Đơn cũ do Admin tạo tay có thể thiếu paidAt: lấy ngày tạo
    const paidSince = { OR: [{ paidAt: { gte: previousFrom } }, { paidAt: null, createdAt: { gte: previousFrom } }] };

    const [plans, addons, hearts] = await Promise.all([
      this.prisma.subscription.findMany({
        where: { paymentStatus: PaymentStatus.PAID, amountPaid: { gt: 0 }, ...paidSince },
        select: { amountPaid: true, paidAt: true, createdAt: true },
      }),
      this.prisma.addonPurchase.findMany({
        where: { paymentStatus: PaymentStatus.PAID, ...paidSince },
        select: { price: true, paidAt: true, createdAt: true },
      }),
      this.prisma.heartTopup.findMany({
        where: { status: HeartTopupStatus.PAID, ...paidSince },
        select: { amountVnd: true, paidAt: true, createdAt: true },
      }),
    ]);

    const series = Array.from({ length: days }, (_, i) => ({
      date: vnDay(new Date(from.getTime() + i * DAY_MS)),
      plans: 0,
      addons: 0,
      hearts: 0,
    }));
    const byDate = new Map(series.map((row) => [row.date, row]));
    const totals = { plans: 0, addons: 0, hearts: 0 };
    let previous = 0;
    const add = (source: keyof typeof totals, amount: number, row: { paidAt: Date | null; createdAt: Date }) => {
      const at = row.paidAt ?? row.createdAt;
      if (at < from) {
        previous += amount;
        return;
      }
      totals[source] += amount;
      const day = byDate.get(vnDay(at));
      if (day) day[source] += amount;
    };
    plans.forEach((row) => add('plans', row.amountPaid, row));
    addons.forEach((row) => add('addons', row.price, row));
    hearts.forEach((row) => add('hearts', row.amountVnd, row));

    return { days, series, totals, total: totals.plans + totals.addons + totals.hearts, previous };
  }

  async dashboard(requestedDays?: number) {
    const days = REVENUE_RANGES.includes(requestedDays ?? 0) ? requestedDays! : 30;
    const since = new Date(Date.now() - days * DAY_MS);
    const [
      revenue, users, newUsers, paidUsers, invitations, published, views,
      withdrawals, transactions, tickets, feedback, affiliates, deletions, recentUsers, recentOrders,
    ] = await Promise.all([
      this.revenue(days),
      this.prisma.user.count({ where: activeUser }),
      this.prisma.user.count({ where: { ...activeUser, createdAt: { gte: since } } }),
      this.prisma.user.count({ where: { ...activeUser, plan: { price: { gt: 0 } }, planExpiresAt: { gt: new Date() } } }),
      this.prisma.invitation.count(),
      this.prisma.invitation.count({ where: { status: InvitationStatus.PUBLISHED } }),
      this.prisma.invitation.aggregate({ _sum: { viewCount: true } }),
      this.prisma.withdrawal.aggregate({
        where: { status: { in: [WithdrawalStatus.PENDING, WithdrawalStatus.APPROVED] } },
        _count: true,
        _sum: { amount: true },
      }),
      this.prisma.bankTransaction.count({ where: NEEDS_RECONCILE }),
      this.prisma.supportTicket.count({ where: { status: SupportTicketStatus.OPEN } }),
      this.prisma.feedback.count({ where: { status: FeedbackStatus.RECEIVED } }),
      this.prisma.affiliatePartner.count({ where: { status: AffiliateStatus.PENDING } }),
      this.prisma.user.count({ where: { ...activeUser, deletionRequestedAt: { not: null } } }),
      this.prisma.user.findMany({
        where: activeUser,
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: { id: true, email: true, name: true, avatarUrl: true, createdAt: true, plan: { select: { tier: true, name: true } } },
      }),
      this.prisma.subscription.findMany({
        where: { amountPaid: { gt: 0 } },
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true, amountPaid: true, paymentStatus: true, createdAt: true,
          user: adminUserSelect, plan: { select: { name: true } },
        },
      }),
    ]);
    return {
      revenue,
      metrics: { users, newUsers, paidUsers, invitations, published, views: views._sum.viewCount ?? 0 },
      pending: {
        withdrawals: withdrawals._count,
        withdrawalAmount: withdrawals._sum.amount ?? 0,
        transactions, tickets, feedback, affiliates, deletions,
      },
      recentUsers,
      recentOrders,
    };
  }

  // ---- Nguoi dung ---------------------------------------------------------------------------

  async createUser(dto: CreateAdminUserDto) {
    const exists = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Email đã tồn tại');
    const { password, ...data } = dto;
    return this.prisma.user.create({
      data: {
        ...data,
        passwordHash: await bcrypt.hash(password, 12),
        wallet: { create: { balance: 0 } },
      },
      select: { id: true, email: true, name: true, phone: true, role: true, createdAt: true },
    });
  }

  async updateUser(id: string, dto: UpdateAdminUserDto, actorId: string) {
    const exists = await this.prisma.user.findUnique({ where: { id }, select: { role: true } });
    if (!exists) throw new NotFoundException('Không tìm thấy người dùng');
    if (id === actorId && dto.role && dto.role !== exists.role) {
      throw new BadRequestException('Bạn không thể tự đổi vai trò của mình');
    }
    return this.prisma.user.update({
      where: { id },
      data: dto,
      select: {
        id: true, email: true, name: true, phone: true, role: true, isLocked: true,
        bonusViews: true, bonusImages: true, bonusInvitations: true,
      },
    });
  }

  async deleteUser(id: string, actorId: string) {
    if (id === actorId) throw new BadRequestException('Bạn không thể tự xoá tài khoản của mình');
    const exists = await this.prisma.user.findUnique({ where: { id }, select: { role: true } });
    if (!exists) throw new NotFoundException('Không tìm thấy người dùng');
    if (exists.role === UserRole.ADMIN) throw new BadRequestException('Hãy bỏ quyền quản trị của tài khoản này trước khi xoá');
    // Xóa mềm để giữ nguyên thanh toán và dữ liệu đối soát; thiệp đang mở được gỡ xuống.
    return this.prisma.$transaction(async (tx) => {
      await tx.session.deleteMany({ where: { userId: id } });
      await tx.oAuthAccount.deleteMany({ where: { userId: id } });
      await tx.bankAccount.deleteMany({ where: { userId: id } });
      await tx.invitation.updateMany({
        where: { userId: id, status: InvitationStatus.PUBLISHED },
        data: { status: InvitationStatus.DRAFT },
      });
      return tx.user.update({
        where: { id },
        data: {
          email: `deleted+${id}${DELETED_EMAIL_DOMAIN}`, passwordHash: null, name: 'Tài khoản đã xóa',
          phone: null, avatarUrl: null, isLocked: true, deletionRequestedAt: null,
        },
        select: { id: true, email: true, name: true, isLocked: true },
      });
    });
  }

  // ---- Thiep, video va man hinh LED ---------------------------------------------------------

  async invitations(search?: string, requestedStatus?: string, page = 1) {
    const status = oneOf(InvitationStatus, requestedStatus);
    const q = search?.trim();
    const where: Prisma.InvitationWhereInput = {
      ...(status ? { status } : {}),
      ...(q ? { OR: [{ title: { contains: q } }, { slug: { contains: q } }, { user: { email: { contains: q } } }] } : {}),
    };
    const [items, total] = await Promise.all([
      this.prisma.invitation.findMany({
        where,
        ...pageArgs(page),
        orderBy: { updatedAt: 'desc' },
        // Khong lay contentJson / profileJson: nang va trang danh sach khong dung
        select: {
          id: true, title: true, slug: true, status: true, viewCount: true, eventDate: true,
          createdAt: true, updatedAt: true, expiresAt: true,
          user: adminUserSelect,
          _count: { select: { guests: true, wishes: true, gifts: true } },
        },
      }),
      this.prisma.invitation.count({ where }),
    ]);
    return { items, total, page, pageSize: PAGE_SIZE };
  }

  async updateInvitation(id: string, status: InvitationStatus) {
    await this.assertExists(this.prisma.invitation.count({ where: { id } }), 'Không tìm thấy thiệp');
    return this.prisma.invitation.update({ where: { id }, data: { status }, select: { id: true, status: true } });
  }

  async deleteInvitation(id: string) {
    await this.assertExists(this.prisma.invitation.count({ where: { id } }), 'Không tìm thấy thiệp');
    return this.prisma.invitation.delete({ where: { id }, select: { id: true } });
  }

  async ledScreens(kind?: string, search?: string, page = 1) {
    const q = search?.trim();
    const where: Prisma.LedScreenWhereInput = {
      ...(kind === 'led' || kind === 'video' ? { kind } : {}),
      ...(q ? { OR: [{ title: { contains: q } }, { user: { email: { contains: q } } }] } : {}),
    };
    const [items, total] = await Promise.all([
      this.prisma.ledScreen.findMany({
        where,
        ...pageArgs(page),
        orderBy: { updatedAt: 'desc' },
        select: {
          id: true, kind: true, title: true, aspect: true, width: true, height: true, theme: true,
          upgradedAt: true, createdAt: true, updatedAt: true, user: adminUserSelect,
        },
      }),
      this.prisma.ledScreen.count({ where }),
    ]);
    return { items, total, page, pageSize: PAGE_SIZE };
  }

  async deleteLedScreen(id: string) {
    await this.assertExists(this.prisma.ledScreen.count({ where: { id } }), 'Không tìm thấy màn hình');
    return this.prisma.ledScreen.delete({ where: { id }, select: { id: true } });
  }

  // ---- Qua va loi chuc ----------------------------------------------------------------------

  async gifts(requestedType?: string, page = 1) {
    const type = oneOf(GiftType, requestedType);
    const where: Prisma.GiftWhereInput = type ? { type } : {};
    const [items, total, sums] = await Promise.all([
      this.prisma.gift.findMany({
        where,
        ...pageArgs(page),
        orderBy: { createdAt: 'desc' },
        include: {
          invitation: { select: { title: true, slug: true, user: adminUserSelect } },
          guest: { select: { name: true } },
          giftItem: { select: { name: true } },
        },
      }),
      this.prisma.gift.count({ where }),
      this.prisma.gift.groupBy({ by: ['type'], _count: { _all: true }, _sum: { amount: true, hearts: true } }),
    ]);
    const of = (key: GiftType) => sums.find((row) => row.type === key);
    return {
      items, total, page, pageSize: PAGE_SIZE,
      summary: {
        bankCount: of(GiftType.BANK_QR)?._count._all ?? 0,
        bankAmount: of(GiftType.BANK_QR)?._sum.amount ?? 0,
        heartCount: of(GiftType.VIRTUAL_GIFT)?._count._all ?? 0,
        heartAmount: of(GiftType.VIRTUAL_GIFT)?._sum.amount ?? 0,
      },
    };
  }

  async wishes(hidden?: string, search?: string, page = 1) {
    const q = search?.trim();
    const where: Prisma.WishWhereInput = {
      ...(hidden === 'true' ? { isHidden: true } : hidden === 'false' ? { isHidden: false } : {}),
      ...(q ? { OR: [{ guestName: { contains: q } }, { message: { contains: q } }, { invitation: { title: { contains: q } } }] } : {}),
    };
    const [items, total] = await Promise.all([
      this.prisma.wish.findMany({
        where,
        ...pageArgs(page),
        orderBy: { createdAt: 'desc' },
        include: { invitation: { select: { title: true, slug: true } } },
      }),
      this.prisma.wish.count({ where }),
    ]);
    return { items, total, page, pageSize: PAGE_SIZE };
  }

  async setWishHidden(id: string, isHidden: boolean) {
    await this.assertExists(this.prisma.wish.count({ where: { id } }), 'Không tìm thấy lời chúc');
    return this.prisma.wish.update({ where: { id }, data: { isHidden } });
  }

  async deleteWish(id: string) {
    await this.assertExists(this.prisma.wish.count({ where: { id } }), 'Không tìm thấy lời chúc');
    return this.prisma.wish.delete({ where: { id } });
  }

  async deleteAffiliate(id: string) {
    await this.assertExists(this.prisma.affiliatePartner.count({ where: { id } }), 'Không tìm thấy cộng tác viên');
    return this.prisma.$transaction(async (tx) => {
      await tx.affiliateConversion.deleteMany({ where: { affiliateId: id } });
      return tx.affiliatePartner.delete({ where: { id } });
    });
  }

  private async assertExists(count: Promise<number>, message: string) {
    if (!(await count)) throw new NotFoundException(message);
  }

  // ---- He thong -----------------------------------------------------------------------------

  /** Tình trạng máy chủ và các phần đã cấu hình (chỉ có / không, không trả giá trị). */
  async health() {
    const started = Date.now();
    await this.prisma.$queryRaw`SELECT 1`;
    const has = (...keys: string[]) => keys.every((key) => Boolean(this.config.get<string>(key)));
    return {
      status: 'healthy',
      database: 'connected',
      uptimeSeconds: Math.floor(process.uptime()),
      databaseLatencyMs: Date.now() - started,
      timestamp: new Date().toISOString(),
      nodeVersion: process.version,
      config: {
        bankAccount: has('PLATFORM_BANK_NAME', 'PLATFORM_BANK_ACCOUNT'),
        sepayWebhook: has('SEPAY_WEBHOOK_API_KEY'),
        paymentSandbox: this.config.get('NODE_ENV') !== 'production' || this.config.get('PAYMENT_SANDBOX') === 'true',
        googleLogin: has('GOOGLE_CLIENT_ID'),
        facebookLogin: has('FACEBOOK_APP_ID', 'FACEBOOK_APP_SECRET'),
        email: has('EMAIL_PROVIDER_URL', 'EMAIL_PROVIDER_TOKEN'),
      },
    };
  }
}
