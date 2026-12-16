import { NotFoundException, Injectable } from '@nestjs/common';
import { InvitationStatus, RsvpStatus } from '@prisma/client';
import { InvitationsService } from '../invitations/invitations.service';
import { PrismaService } from '../prisma/prisma.service';
import { SubmitPublicRsvpDto } from './dto/submit-public-rsvp.dto';
import { SubmitRsvpDto } from './dto/submit-rsvp.dto';

@Injectable()
export class RsvpService {
  constructor(
    private prisma: PrismaService,
    private invitationsService: InvitationsService,
  ) {}

  // Guest-facing (PUBLIC) - guest bam "Co tham du/Khong tham du" tren trang thiep ca nhan hoa.
  async submit(guestToken: string, dto: SubmitRsvpDto) {
    const guest = await this.prisma.guest.findUnique({
      where: { personalizedToken: guestToken },
    });
    if (!guest) throw new NotFoundException('Link không hợp lệ');

    return this.prisma.rsvp.upsert({
      where: { guestId: guest.id },
      update: {
        status: dto.status,
        numberOfCompanions: dto.numberOfCompanions ?? 0,
        note: dto.note,
        respondedAt: new Date(),
      },
      create: {
        guestId: guest.id,
        status: dto.status,
        numberOfCompanions: dto.numberOfCompanions ?? 0,
        note: dto.note,
        respondedAt: new Date(),
      },
    });
  }

  // Guest-facing (PUBLIC) - khach mo thiep chung (khong co link ca nhan) van xac nhan tham du:
  // tao Guest moi theo ten da nhap roi ghi Rsvp.
  async submitBySlug(slug: string, dto: SubmitPublicRsvpDto) {
    const invitation = await this.prisma.invitation.findUnique({
      where: { slug },
    });
    if (!invitation || invitation.status !== InvitationStatus.PUBLISHED) {
      throw new NotFoundException('Không tìm thấy thiệp');
    }

    const guest = await this.prisma.guest.create({
      data: { invitationId: invitation.id, name: dto.name.trim(), selfRegistered: true },
    });

    const rsvp = await this.prisma.rsvp.create({
      data: {
        guestId: guest.id,
        status: dto.status,
        numberOfCompanions: dto.numberOfCompanions ?? 0,
        note: dto.note,
        respondedAt: new Date(),
      },
    });
    // Tra token cua khach vua tao de trinh duyet luu lai: lan sau khach sua xac nhan qua
    // POST guest-links/:token/rsvp (upsert) thay vi tao them mot Guest trung ten.
    return { ...rsvp, guestToken: guest.personalizedToken };
  }

  // Host-facing - thong ke tong hop (muc 3.6: da gui/da xem/da xac nhan/tu choi/chua phan hoi).
  async statsForInvitation(invitationId: string, userId: string) {
    await this.invitationsService.assertAccess(invitationId, userId);

    const guests = await this.prisma.guest.findMany({
      where: { invitationId },
      include: { rsvp: true },
    });

    const total = guests.length;
    const sent = guests.filter((g) => g.sentAt).length;
    const viewed = guests.filter((g) => g.viewedAt).length;
    const attending = guests.filter(
      (g) => g.rsvp?.status === RsvpStatus.ATTENDING,
    );
    const notAttending = guests.filter(
      (g) => g.rsvp?.status === RsvpStatus.NOT_ATTENDING,
    ).length;
    const pending = total - attending.length - notAttending;
    const totalCompanions = attending.reduce(
      (sum, g) => sum + (g.rsvp?.numberOfCompanions ?? 0),
      0,
    );

    return {
      total,
      sent,
      viewed,
      attending: attending.length,
      notAttending,
      pending,
      totalAttendeesIncludingCompanions: attending.length + totalCompanions,
    };
  }
}
