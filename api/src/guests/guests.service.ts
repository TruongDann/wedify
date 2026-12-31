import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { GuestGroup } from '@prisma/client';
import { InvitationsService } from '../invitations/invitations.service';
import { PrismaService } from '../prisma/prisma.service';
import { BulkCreateGuestDto } from './dto/bulk-create-guest.dto';
import { CreateGuestDto } from './dto/create-guest.dto';
import { UpdateGuestDto } from './dto/update-guest.dto';

@Injectable()
export class GuestsService {
  constructor(
    private prisma: PrismaService,
    private invitationsService: InvitationsService,
  ) {}

  /**
   * Hạn mức khách mời của thiệp, theo gói của chủ thiệp (không phải người cùng quản lý).
   * Chỉ tính khách do chủ thiệp thêm; khách tự xác nhận qua link chung không tính.
   */
  async quota(invitationId: string, userId: string) {
    await this.invitationsService.assertAccess(invitationId, userId);
    return this.quotaFor(invitationId);
  }

  private async quotaFor(invitationId: string) {
    const [invitation, used] = await Promise.all([
      this.prisma.invitation.findUniqueOrThrow({
        where: { id: invitationId },
        select: { user: { select: { plan: { select: { name: true, tier: true, maxGuestsPerInvitation: true } } } } },
      }),
      this.prisma.guest.count({ where: { invitationId, selfRegistered: false } }),
    ]);
    const plan = invitation.user.plan;
    return {
      used,
      limit: plan?.maxGuestsPerInvitation ?? null,
      planName: plan?.name ?? null,
      planTier: plan?.tier ?? null,
    };
  }

  /** Chặn khi thêm `adding` khách sẽ vượt hạn mức của gói. */
  private async assertRoom(invitationId: string, adding: number) {
    const { used, limit, planName } = await this.quotaFor(invitationId);
    if (limit === null || used + adding <= limit) return;
    const left = Math.max(0, limit - used);
    throw new ForbiddenException(
      left === 0
        ? `Gói ${planName} cho tối đa ${limit} khách mời mỗi thiệp. Nâng cấp gói để thêm khách.`
        : `Gói ${planName} cho tối đa ${limit} khách mời mỗi thiệp, thiệp này chỉ còn thêm được ${left} khách.`,
    );
  }

  async create(invitationId: string, userId: string, dto: CreateGuestDto) {
    await this.invitationsService.assertAccess(invitationId, userId);
    await this.assertRoom(invitationId, 1);
    return this.prisma.guest.create({ data: { invitationId, ...dto } });
  }

  async bulkCreate(invitationId: string, userId: string, dto: BulkCreateGuestDto) {
    await this.invitationsService.assertAccess(invitationId, userId);
    await this.assertRoom(invitationId, dto.guests.length);
    const result = await this.prisma.guest.createMany({
      data: dto.guests.map((g) => ({ invitationId, ...g })),
    });
    return { created: result.count };
  }

  async findAllByInvitation(
    invitationId: string,
    userId: string,
    group?: string,
  ) {
    await this.invitationsService.assertAccess(invitationId, userId);

    const where: Record<string, unknown> = { invitationId };
    if (group) {
      where.group = group as GuestGroup;
    }

    return this.prisma.guest.findMany({
      where: where as never,
      include: { rsvp: true },
      orderBy: { createdAt: 'asc' },
    });
  }

  async update(id: string, userId: string, dto: UpdateGuestDto) {
    const guest = await this.prisma.guest.findUnique({ where: { id } });
    if (!guest) throw new NotFoundException('Không tìm thấy khách mời');
    await this.invitationsService.assertAccess(guest.invitationId, userId);
    return this.prisma.guest.update({ where: { id }, data: dto });
  }

  async remove(id: string, userId: string) {
    const guest = await this.prisma.guest.findUnique({ where: { id } });
    if (!guest) throw new NotFoundException('Không tìm thấy khách mời');
    await this.invitationsService.assertAccess(guest.invitationId, userId);
    return this.prisma.guest.delete({ where: { id } });
  }

  async markSent(id: string, userId: string) {
    const guest = await this.prisma.guest.findUnique({ where: { id } });
    if (!guest) throw new NotFoundException('Không tìm thấy khách mời');
    await this.invitationsService.assertAccess(guest.invitationId, userId);
    return this.prisma.guest.update({
      where: { id },
      data: { sentAt: new Date() },
    });
  }

  // Guest-facing (PUBLIC) - khach mo link ca nhan hoa /t/{personalizedToken}. Tra ve ca
  // ten/cach xung ho (muc 3.3: "Moi anh Huy") lan thong tin thiep de FE render 1 lan goi.
  async findByToken(token: string) {
    const guest = await this.prisma.guest.findUnique({
      where: { personalizedToken: token },
      // Khong tra so dien thoai, email va ghi chu rieng cua chu thiep ve khach
      select: {
        id: true,
        name: true,
        honorific: true,
        personalizedToken: true,
        invitationId: true,
        viewedAt: true,
        invitation: { select: { id: true, slug: true, title: true } },
        rsvp: true,
      },
    });
    if (!guest) throw new NotFoundException('Link không hợp lệ');

    if (!guest.viewedAt) {
      await this.prisma.guest.update({
        where: { id: guest.id },
        data: { viewedAt: new Date() },
      });
    }

    return guest;
  }
}
