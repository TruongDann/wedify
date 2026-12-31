import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InvitationStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { VISITOR_ID_PATTERN } from './dto/set-like.dto';

@Injectable()
export class LikesService {
  constructor(private prisma: PrismaService) {}

  private async publishedInvitationId(slug: string) {
    const invitation = await this.prisma.invitation.findUnique({
      where: { slug },
      select: { id: true, status: true },
    });
    if (!invitation || invitation.status !== InvitationStatus.PUBLISHED) {
      throw new NotFoundException('Không tìm thấy thiệp');
    }
    return invitation.id;
  }

  private async summary(invitationId: string, visitorId?: string) {
    const [count, mine] = await Promise.all([
      this.prisma.invitationLike.count({ where: { invitationId } }),
      visitorId
        ? this.prisma.invitationLike.findUnique({
            where: { invitationId_visitorId: { invitationId, visitorId } },
            select: { id: true },
          })
        : null,
    ]);
    return { count, liked: Boolean(mine) };
  }

  // Guest-facing (PUBLIC) - tong luot thich + trinh duyet nay da thich chua.
  async getBySlug(slug: string, visitorId?: string) {
    if (visitorId && !VISITOR_ID_PATTERN.test(visitorId)) {
      throw new BadRequestException('visitorId không hợp lệ');
    }
    const invitationId = await this.publishedInvitationId(slug);
    return this.summary(invitationId, visitorId);
  }

  // Guest-facing (PUBLIC) - thich / bo thich; goi lai nhieu lan van chi tinh 1 luot (idempotent).
  async setBySlug(slug: string, visitorId: string, liked: boolean) {
    const invitationId = await this.publishedInvitationId(slug);
    if (liked) {
      await this.prisma.invitationLike.upsert({
        where: { invitationId_visitorId: { invitationId, visitorId } },
        create: { invitationId, visitorId },
        update: {},
      });
    } else {
      await this.prisma.invitationLike.deleteMany({ where: { invitationId, visitorId } });
    }
    return this.summary(invitationId, visitorId);
  }
}
