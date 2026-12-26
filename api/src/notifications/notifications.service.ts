import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { NotificationType, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const PAGE_SIZE = 20;

export interface NotifyInput {
  /** Tu dat id khi thong bao chi duoc tao mot lan (tao lai se loi trung khoa) */
  id?: string;
  userId: string;
  type: NotificationType;
  title: string;
  body?: string | null;
  link?: string | null;
  refId?: string | null;
  invitationId?: string | null;
}

type Db = PrismaService | Prisma.TransactionClient;

const clip = (value: string | null | undefined, max: number) => {
  const text = value?.replace(/\s+/g, ' ').trim();
  if (!text) return null;
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
};

export const formatVnNumber = (value: number) => new Intl.NumberFormat('vi-VN').format(value);

/**
 * Thong bao cho chu thiep (chuong tren dashboard + trang Hoat dong).
 * - Trong luong thanh toan: goi `create(input, tx)` ben trong transaction settle -> chi tao khi
 *   don thuc su chuyen sang PAID (webhook goi lap lai khong tao thong bao trung).
 * - Trong luong cua khach (loi chuc, RSVP, qua): goi `createSafe` - loi ghi thong bao chi ghi log,
 *   khong lam hong viec khach gui.
 */
@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(private prisma: PrismaService) {}

  create(input: NotifyInput, db: Db = this.prisma) {
    return db.notification.create({
      data: {
        id: input.id,
        userId: input.userId,
        type: input.type,
        title: clip(input.title, 200) ?? '',
        body: clip(input.body, 500),
        link: input.link ?? null,
        refId: input.refId ?? null,
        invitationId: input.invitationId ?? null,
      },
    });
  }

  async createSafe(input: NotifyInput) {
    try {
      await this.create(input);
    } catch (err) {
      this.logger.warn(`Không ghi được thông báo ${input.type} cho ${input.userId}: ${(err as Error).message}`);
    }
  }

  async findMine(userId: string, options: { type?: NotificationType; unread?: boolean; page?: number }) {
    const page = Math.max(1, options.page ?? 1);
    const where: Prisma.NotificationWhereInput = {
      userId,
      ...(options.type && Object.values(NotificationType).includes(options.type) ? { type: options.type } : {}),
      ...(options.unread ? { readAt: null } : {}),
    };
    const [items, total, unreadCount] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        select: {
          id: true,
          type: true,
          title: true,
          body: true,
          link: true,
          invitationId: true,
          readAt: true,
          createdAt: true,
        },
      }),
      this.prisma.notification.count({ where }),
      this.unreadCount(userId),
    ]);
    return { items, total, page, pageSize: PAGE_SIZE, unreadCount };
  }

  unreadCount(userId: string) {
    return this.prisma.notification.count({ where: { userId, readAt: null } });
  }

  async markRead(userId: string, id: string) {
    const result = await this.prisma.notification.updateMany({
      where: { id, userId, readAt: null },
      data: { readAt: new Date() },
    });
    if (result.count === 0) {
      const exists = await this.prisma.notification.count({ where: { id, userId } });
      if (!exists) throw new NotFoundException('Không tìm thấy thông báo');
    }
    return { unreadCount: await this.unreadCount(userId) };
  }

  async markAllRead(userId: string, type?: NotificationType) {
    await this.prisma.notification.updateMany({
      where: {
        userId,
        readAt: null,
        ...(type && Object.values(NotificationType).includes(type) ? { type } : {}),
      },
      data: { readAt: new Date() },
    });
    return { unreadCount: await this.unreadCount(userId) };
  }
}
