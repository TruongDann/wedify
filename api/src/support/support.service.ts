import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { NotificationType, Prisma, SupportTicketStatus } from '@prisma/client';
import { NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSupportTicketDto, SupportMessageDto } from './dto/support.dto';

const PAGE_SIZE = 20;
/** Số yêu cầu đang mở tối đa mỗi tài khoản, tránh mở trùng hàng loạt */
const MAX_OPEN_TICKETS = 10;

const ticketSummary = {
  id: true,
  subject: true,
  topic: true,
  status: true,
  lastMessageAt: true,
  createdAt: true,
  invitation: { select: { id: true, title: true, slug: true } },
  _count: { select: { messages: true } },
  messages: {
    orderBy: { createdAt: 'desc' },
    take: 1,
    select: { content: true, fromStaff: true, createdAt: true },
  },
} satisfies Prisma.SupportTicketSelect;

const messageSelect = {
  id: true,
  fromStaff: true,
  content: true,
  imageUrls: true,
  createdAt: true,
} satisfies Prisma.SupportMessageSelect;

const userSelect = { select: { id: true, name: true, email: true, avatarUrl: true } };

const cleanImages = (urls?: string[]) => {
  const list = (urls ?? []).map((url) => url.trim()).filter(Boolean);
  return list.length ? list : Prisma.DbNull;
};

const toSummary = <T extends { messages: unknown[] }>({ messages, ...ticket }: T) => ({
  ...ticket,
  lastMessage: messages[0] ?? null,
});

@Injectable()
export class SupportService {
  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
  ) {}

  // ---- Nguoi dung ---------------------------------------------------------------------------

  async findMine(userId: string) {
    const tickets = await this.prisma.supportTicket.findMany({
      where: { userId },
      orderBy: { lastMessageAt: 'desc' },
      select: ticketSummary,
    });
    return tickets.map(toSummary);
  }

  async create(userId: string, dto: CreateSupportTicketDto) {
    const open = await this.prisma.supportTicket.count({
      where: { userId, status: { not: SupportTicketStatus.CLOSED } },
    });
    if (open >= MAX_OPEN_TICKETS) {
      throw new BadRequestException(`Bạn đang có ${open} yêu cầu chưa đóng, hãy đóng bớt trước khi gửi yêu cầu mới`);
    }
    if (dto.invitationId) {
      const owned = await this.prisma.invitation.count({ where: { id: dto.invitationId, userId } });
      if (!owned) throw new BadRequestException('Thiệp liên quan không thuộc tài khoản của bạn');
    }
    const ticket = await this.prisma.supportTicket.create({
      data: {
        userId,
        subject: dto.subject.trim(),
        topic: dto.topic,
        invitationId: dto.invitationId ?? null,
        messages: {
          create: { authorId: userId, content: dto.content.trim(), imageUrls: cleanImages(dto.imageUrls) },
        },
      },
      select: { id: true },
    });
    return this.findOneForUser(userId, ticket.id);
  }

  async findOneForUser(userId: string, id: string) {
    const ticket = await this.prisma.supportTicket.findFirst({
      where: { id, userId },
      select: { ...ticketSummary, messages: { orderBy: { createdAt: 'asc' }, select: messageSelect } },
    });
    if (!ticket) throw new NotFoundException('Không tìm thấy yêu cầu hỗ trợ');
    return ticket;
  }

  /** Người dùng nhắn tiếp: yêu cầu quay về "chờ hỗ trợ" (kể cả khi đã đóng). */
  async replyAsUser(userId: string, id: string, dto: SupportMessageDto) {
    const ticket = await this.prisma.supportTicket.findFirst({ where: { id, userId }, select: { id: true } });
    if (!ticket) throw new NotFoundException('Không tìm thấy yêu cầu hỗ trợ');
    const now = new Date();
    await this.prisma.$transaction([
      this.prisma.supportMessage.create({
        data: { ticketId: id, authorId: userId, content: dto.content.trim(), imageUrls: cleanImages(dto.imageUrls) },
      }),
      this.prisma.supportTicket.update({
        where: { id },
        data: { status: SupportTicketStatus.OPEN, lastMessageAt: now },
      }),
    ]);
    return this.findOneForUser(userId, id);
  }

  async closeByUser(userId: string, id: string) {
    const result = await this.prisma.supportTicket.updateMany({
      where: { id, userId },
      data: { status: SupportTicketStatus.CLOSED },
    });
    if (result.count === 0) throw new NotFoundException('Không tìm thấy yêu cầu hỗ trợ');
    return this.findOneForUser(userId, id);
  }

  // ---- Quan tri -----------------------------------------------------------------------------

  async findAll(status?: SupportTicketStatus, page = 1) {
    const where: Prisma.SupportTicketWhereInput =
      status && Object.values(SupportTicketStatus).includes(status) ? { status } : {};
    const [tickets, total, counts] = await Promise.all([
      this.prisma.supportTicket.findMany({
        where,
        // Yeu cau dang cho ho tro len dau, cu nhat truoc de tra loi theo thu tu
        orderBy: [{ status: 'asc' }, { lastMessageAt: 'desc' }],
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        select: { ...ticketSummary, user: userSelect },
      }),
      this.prisma.supportTicket.count({ where }),
      this.prisma.supportTicket.groupBy({ by: ['status'], _count: { _all: true } }),
    ]);
    return {
      items: tickets.map(toSummary),
      total,
      page,
      pageSize: PAGE_SIZE,
      counts: Object.fromEntries(counts.map((row) => [row.status, row._count._all])),
    };
  }

  async findOneForAdmin(id: string) {
    const ticket = await this.prisma.supportTicket.findUnique({
      where: { id },
      select: {
        ...ticketSummary,
        user: userSelect,
        messages: { orderBy: { createdAt: 'asc' }, select: messageSelect },
      },
    });
    if (!ticket) throw new NotFoundException('Không tìm thấy yêu cầu hỗ trợ');
    return ticket;
  }

  async replyAsStaff(staffId: string, id: string, dto: SupportMessageDto) {
    const ticket = await this.prisma.supportTicket.findUnique({
      where: { id },
      select: { id: true, userId: true, subject: true, invitationId: true },
    });
    if (!ticket) throw new NotFoundException('Không tìm thấy yêu cầu hỗ trợ');
    const content = dto.content.trim();
    await this.prisma.$transaction(async (tx) => {
      await tx.supportMessage.create({
        data: { ticketId: id, authorId: staffId, fromStaff: true, content, imageUrls: cleanImages(dto.imageUrls) },
      });
      await tx.supportTicket.update({
        where: { id },
        data: { status: SupportTicketStatus.ANSWERED, lastMessageAt: new Date() },
      });
      await this.notifications.create(
        {
          userId: ticket.userId,
          type: NotificationType.SUPPORT,
          title: `Đội hỗ trợ đã trả lời: ${ticket.subject}`,
          body: content,
          link: `/dashboard/support/${id}`,
          refId: id,
          invitationId: ticket.invitationId,
        },
        tx,
      );
    });
    return this.findOneForAdmin(id);
  }

  async updateStatus(id: string, status: SupportTicketStatus) {
    const result = await this.prisma.supportTicket.updateMany({ where: { id }, data: { status } });
    if (result.count === 0) throw new NotFoundException('Không tìm thấy yêu cầu hỗ trợ');
    return this.findOneForAdmin(id);
  }
}
