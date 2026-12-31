import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PlanTier, Prisma, UserRole } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

const PAGE_SIZE = 20;
/** Email thay the cua tai khoan da bi Admin xoa (xoa mem) */
export const DELETED_EMAIL_DOMAIN = '@deleted.local';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  getProfile(userId: string) {
    return this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        emailVerified: true,
        name: true,
        phone: true,
        avatarUrl: true,
        role: true,
        plan: true,
        planExpiresAt: true,
        createdAt: true,
      },
    });
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    await this.prisma.user.update({ where: { id: userId }, data: dto });
    return this.getProfile(userId);
  }

  async requestDeletion(userId: string) {
    const user = await this.prisma.user.findUniqueOrThrow({ where: { id: userId }, select: { deletionRequestedAt: true } });
    if (user.deletionRequestedAt) return { deletionRequestedAt: user.deletionRequestedAt };
    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: { deletionRequestedAt: new Date() },
      select: { deletionRequestedAt: true },
    });
    return { deletionRequestedAt: updated.deletionRequestedAt };
  }

  async cancelDeletion(userId: string) {
    await this.prisma.user.update({ where: { id: userId }, data: { deletionRequestedAt: null } });
    return { deletionRequestedAt: null };
  }

  // Danh sach user cho Admin Panel (muc 3.15): tim kiem, loc + phan trang.
  async findAll(options: { search?: string; tier?: string; state?: string; page: number }) {
    const { page } = options;
    const q = options.search?.trim();
    const tier = Object.values(PlanTier).find((value) => value === options.tier);
    const now = new Date();
    // Goi tra phi het han duoc coi la Free (giong SubscriptionsService.activeTier)
    const paid: Prisma.UserWhereInput = {
      plan: { tier },
      OR: [{ planExpiresAt: null }, { planExpiresAt: { gt: now } }],
    };
    const where: Prisma.UserWhereInput = {
      AND: [
        // Tai khoan Admin da xoa chi con vo rong de giu doi soat
        { email: { not: { endsWith: DELETED_EMAIL_DOMAIN } } },
        q ? { OR: [{ email: { contains: q } }, { name: { contains: q } }, { phone: { contains: q } }] } : {},
        tier === PlanTier.FREE
          ? { OR: [{ planId: null }, { plan: { tier } }, { planExpiresAt: { lte: now } }] }
          : tier
            ? paid
            : {},
        options.state === 'locked' ? { isLocked: true } : {},
        options.state === 'admin' ? { role: UserRole.ADMIN } : {},
        options.state === 'deleting' ? { deletionRequestedAt: { not: null } } : {},
      ],
    };

    const [items, total] = await Promise.all([
      this.prisma.user.findMany({
        where,
        select: {
          id: true,
          email: true,
          name: true,
          phone: true,
          avatarUrl: true,
          role: true,
          isLocked: true,
          planExpiresAt: true,
          deletionRequestedAt: true,
          createdAt: true,
          plan: { select: { tier: true, name: true } },
          _count: { select: { invitations: true } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      }),
      this.prisma.user.count({ where }),
    ]);

    return { items, total, page, pageSize: PAGE_SIZE };
  }

  /** Ho so day du cho trang chi tiet nguoi dung: goi, han muc, vi, thiep, don hang, yeu cau ho tro. */
  async findOne(id: string) {
    const order = { orderBy: { createdAt: 'desc' }, take: 10 } as const;
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        emailVerified: true,
        name: true,
        phone: true,
        avatarUrl: true,
        role: true,
        isLocked: true,
        planExpiresAt: true,
        bonusViews: true,
        bonusImages: true,
        bonusInvitations: true,
        deletionRequestedAt: true,
        createdAt: true,
        plan: true,
        accounts: { select: { provider: true } },
        wallet: { select: { balance: true, heartBalance: true, receivedHearts: true } },
        invitations: {
          select: { id: true, slug: true, title: true, status: true, viewCount: true, updatedAt: true },
          orderBy: { updatedAt: 'desc' },
          take: 10,
        },
        subscriptions: { ...order, include: { plan: { select: { tier: true, name: true } } } },
        addonPurchases: { ...order },
        supportTickets: { select: { id: true, subject: true, status: true, lastMessageAt: true }, orderBy: { lastMessageAt: 'desc' }, take: 5 },
        _count: { select: { invitations: true, ledScreens: true, supportTickets: true } },
      },
    });
    if (!user) throw new NotFoundException('Không tìm thấy người dùng');
    const [views, lastSession] = await Promise.all([
      this.prisma.invitation.aggregate({ where: { userId: id }, _sum: { viewCount: true } }),
      this.prisma.session.findFirst({ where: { userId: id }, orderBy: { lastActiveAt: 'desc' }, select: { lastActiveAt: true } }),
    ]);
    const { accounts, ...rest } = user;
    return {
      ...rest,
      providers: accounts.map((account) => account.provider),
      totalViews: views._sum.viewCount ?? 0,
      lastActiveAt: lastSession?.lastActiveAt ?? null,
    };
  }

  async setLocked(id: string, isLocked: boolean, actorId: string) {
    if (id === actorId) throw new BadRequestException('Bạn không thể tự khoá tài khoản của mình');
    if (!(await this.prisma.user.count({ where: { id } }))) throw new NotFoundException('Không tìm thấy người dùng');
    return this.prisma.$transaction(async (tx) => {
      const user = await tx.user.update({
        where: { id },
        data: { isLocked },
        select: { id: true, email: true, isLocked: true },
      });
      if (isLocked) await tx.session.deleteMany({ where: { userId: id } });
      return user;
    });
  }
}
