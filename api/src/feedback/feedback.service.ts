import { BadRequestException, HttpException, HttpStatus, Injectable, NotFoundException } from '@nestjs/common';
import { FeedbackStatus, FeedbackType, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateFeedbackDto } from './dto/create-feedback.dto';
import { UpdateFeedbackDto } from './dto/update-feedback.dto';

const PAGE_SIZE = 20;
// Chặn spam: mỗi tài khoản tối đa ngần này góp ý trong 24 giờ
const DAILY_LIMIT = 20;

const userSelect = { select: { id: true, email: true, name: true } } as const;

@Injectable()
export class FeedbackService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, dto: CreateFeedbackDto) {
    const content = dto.content.trim();
    if (!content) throw new BadRequestException('Hãy viết vài dòng góp ý');
    const since = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const recent = await this.prisma.feedback.count({ where: { userId, createdAt: { gte: since } } });
    if (recent >= DAILY_LIMIT) {
      throw new HttpException('Bạn đã gửi nhiều góp ý trong hôm nay, hãy thử lại vào ngày mai', HttpStatus.TOO_MANY_REQUESTS);
    }
    return this.prisma.feedback.create({
      data: {
        userId,
        category: dto.category,
        content,
        imageUrl: dto.imageUrl?.trim() || null,
      },
    });
  }

  findMine(userId: string) {
    return this.prisma.feedback.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async findAll(status?: FeedbackStatus, category?: FeedbackType, page = 1) {
    const where: Prisma.FeedbackWhereInput = {
      ...(status && Object.values(FeedbackStatus).includes(status) ? { status } : {}),
      ...(category && Object.values(FeedbackType).includes(category) ? { category } : {}),
    };
    const [items, total, counts] = await Promise.all([
      this.prisma.feedback.findMany({
        where,
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        orderBy: { createdAt: 'desc' },
        include: { user: userSelect },
      }),
      this.prisma.feedback.count({ where }),
      this.prisma.feedback.groupBy({ by: ['status'], _count: { _all: true } }),
    ]);
    return {
      items,
      total,
      page,
      pageSize: PAGE_SIZE,
      counts: Object.fromEntries(counts.map((row) => [row.status, row._count._all])),
    };
  }

  async update(id: string, dto: UpdateFeedbackDto) {
    const exists = await this.prisma.feedback.findUnique({ where: { id }, select: { id: true } });
    if (!exists) throw new NotFoundException('Không tìm thấy góp ý');

    const reply = dto.adminReply === undefined ? undefined : dto.adminReply.trim() || null;
    return this.prisma.feedback.update({
      where: { id },
      data: {
        ...(reply !== undefined ? { adminReply: reply, repliedAt: reply ? new Date() : null } : {}),
        status: dto.status ?? (reply ? FeedbackStatus.RESPONDED : undefined),
      },
      include: { user: userSelect },
    });
  }

  async remove(id: string) {
    const exists = await this.prisma.feedback.findUnique({ where: { id }, select: { id: true } });
    if (!exists) throw new NotFoundException('Không tìm thấy góp ý');
    return this.prisma.feedback.delete({ where: { id } });
  }
}
