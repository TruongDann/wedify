import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CollaboratorRole, GiftType, InvitationStatus, NotificationType, PlanTier, Prisma, RsvpStatus } from '@prisma/client';
import { cardPhoto, countOwnImages } from '../common/card-images';
import { formatVnNumber, NotificationsService } from '../notifications/notifications.service';
import { PrismaService } from '../prisma/prisma.service';
import { AddCollaboratorDto } from './dto/add-collaborator.dto';
import { CreateInvitationDto } from './dto/create-invitation.dto';
import { UpdateInvitationDto } from './dto/update-invitation.dto';

const COMBINING_DIACRITICS_REGEX = /[̀-ͯ]/g;

function slugify(text: string): string {
  return text
    // "đ"/"Đ" la CHU CAI RIENG trong tieng Viet, khong phai nguyen am+dau nen NFD KHONG tach
    // duoc (khac voi "ă/â/ê/ô/ơ/ư" tach duoc qua normalize) - phai thay tay truoc.
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .normalize('NFD')
    .replace(COMBINING_DIACRITICS_REGEX, '') // bo dau con lai sau khi normalize NFD
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
    .slice(0, 60);
}

// Duong dan nguoi dung tu dat: cat 60 ky tu co the de lai "-" o cuoi
const normalizeSlug = (text: string) => slugify(text).replace(/-+$/, '');

const SLUG_MIN_LENGTH = 3;
// Moi thiep giu toi da ngan nay duong dan cu (link da gui cho khach van mo duoc)
const MAX_SLUG_ALIASES = 10;
// Trung voi route cua frontend (src/app/*) hoac de danh cho trang sap lam: khong cho dat lam slug
const RESERVED_SLUGS = new Set([
  'admin', 'api', 'assets', 'dashboard', 'editor', 'invitation', 'login', 'logout', 'preview', 'pricing',
  'register', 'reset-password', 'show', 'template', 'templates', 'verify-email', 'huong-dan', 'legal',
  'blog', 'led', 'video-dam-ngo', 'man-hinh-led-dam-cuoi', 'guides', 'partner', 'support', 'wedify', 'favicon-ico', 'icon-png', 'robots-txt', 'sitemap-xml',
]);

@Injectable()
export class InvitationsService {
  private readonly logger = new Logger(InvitationsService.name);

  constructor(
    private prisma: PrismaService,
    private notifications: NotificationsService,
  ) {}

  private async resolveTemplateId(templateId?: string): Promise<string | undefined> {
    const value = templateId?.trim();
    if (!value) return undefined;

    const template = await this.prisma.template.findUnique({
      where: { id: value },
      select: { id: true },
    });

    return template ? value : undefined;
  }

  private async generateUniqueSlug(title: string): Promise<string> {
    const base = slugify(title) || 'thiep';
    for (let attempt = 0; attempt < 20; attempt++) {
      const suffix = Math.random().toString(36).slice(2, 8);
      const candidate = `${base}-${suffix}`;
      const existing = await this.prisma.invitation.findUnique({
        where: { slug: candidate },
      });
      if (!existing) return candidate;
    }
    throw new BadRequestException('Không tạo được link thiệp, vui lòng thử lại');
  }

  // Kiem tra userId co quyen xem/sua invitation nay khong (chinh chu hoac collaborator),
  // nem ForbiddenException/NotFoundException neu khong hop le. Tra ve role de controller/service
  // khac quyet dinh them (vd chi OWNER moi duoc xoa/moi collaborator).
  async assertAccess(
    invitationId: string,
    userId: string,
  ): Promise<'OWNER' | CollaboratorRole> {
    const invitation = await this.prisma.invitation.findUnique({
      where: { id: invitationId },
      include: { collaborators: true },
    });
    if (!invitation) throw new NotFoundException('Không tìm thấy thiệp');

    if (invitation.userId === userId) return 'OWNER';
    const collab = invitation.collaborators.find((c) => c.userId === userId);
    if (!collab) {
      throw new ForbiddenException('Bạn không có quyền truy cập thiệp này');
    }
    return collab.role;
  }

  async create(userId: string, dto: CreateInvitationDto) {
    const user = await this.prisma.user.findUniqueOrThrow({
      where: { id: userId },
      include: { plan: true },
    });

    const ownedCount = await this.prisma.invitation.count({
      where: { userId },
    });
    // Han muc = goi + so thiep mua them (Add-on)
    const maxInvitations = user.plan ? user.plan.maxInvitations + user.bonusInvitations : null;
    if (user.plan && maxInvitations !== null && ownedCount >= maxInvitations) {
      throw new BadRequestException(
        `Tài khoản chỉ được tạo tối đa ${maxInvitations} thiệp. Nâng cấp gói hoặc mua thêm thiệp để tạo tiếp.`,
      );
    }
    await this.assertImageRoom(userId, dto.contentJson);

    const validTemplateId = await this.resolveTemplateId(dto.templateId);
    const slug = await this.generateUniqueSlug(dto.title);
    return this.prisma.invitation.create({
      data: {
        userId,
        slug,
        title: dto.title,
        templateId: validTemplateId,
        eventDate: dto.eventDate ? new Date(dto.eventDate) : undefined,
        location: dto.location,
        profileJson: (dto.profileJson ?? {}) as never,
        contentJson: dto.contentJson as never,
        status: InvitationStatus.DRAFT,
      },
    });
  }

  // Han muc anh moi thiep = goi + so anh mua them (Add-on). null = khong gioi han.
  private async imageLimit(ownerId: string) {
    const owner = await this.prisma.user.findUniqueOrThrow({
      where: { id: ownerId },
      select: { bonusImages: true, plan: { select: { name: true, maxImages: true } } },
    });
    const max = owner.plan?.maxImages ?? 0;
    return { limit: max > 0 ? max + owner.bonusImages : null, planName: owner.plan?.name ?? null };
  }

  async newImageQuota(userId: string) {
    return { used: 0, ...(await this.imageLimit(userId)) };
  }

  /** `used` la so anh trong ban da luu; tinh theo goi cua chu thiep, khong phai nguoi cung quan ly. */
  async imageQuota(id: string, userId: string) {
    await this.assertAccess(id, userId);
    const { userId: ownerId, contentJson } = await this.prisma.invitation.findUniqueOrThrow({
      where: { id },
      select: { userId: true, contentJson: true },
    });
    return { used: countOwnImages(contentJson), ...(await this.imageLimit(ownerId)) };
  }

  // Chan khi luu lam so anh vuot han muc. Thiep dang vuot san (goi ha xuong, anh co tu truoc khi co
  // han muc) van luu duoc, mien la khong them anh.
  private async assertImageRoom(ownerId: string, next: unknown, saved: () => Promise<unknown> = async () => null) {
    const count = countOwnImages(next);
    if (count === 0) return;
    const { limit, planName } = await this.imageLimit(ownerId);
    if (limit === null || count <= limit) return;
    if (count <= countOwnImages(await saved())) return;
    throw new ForbiddenException(
      `Thiệp có ${count} ảnh tải lên, gói ${planName} cho tối đa ${limit} ảnh mỗi thiệp. Bớt ảnh, nâng cấp gói hoặc mua thêm ảnh để lưu.`,
    );
  }

  // "Thiệp đã tạo" (muc /thiep-online/khach-hang) - ca thiep so huu lan thiep duoc chia se quyen.
  async findMine(userId: string) {
    const invitations = await this.prisma.invitation.findMany({
      where: {
        OR: [{ userId }, { collaborators: { some: { userId } } }],
      },
      include: {
        template: { select: { id: true, name: true, thumbnailUrl: true } },
        _count: { select: { guests: true, wishes: true } },
      },
    });
    // Khong orderBy trong MySQL: moi dong keo theo contentJson (co thiep hon 1 MB), vuot bo nho sap xep
    // cua may chu thi bao loi 1038 "Out of sort memory"
    return invitations.sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  async findOne(id: string, userId: string) {
    await this.assertAccess(id, userId);
    return this.prisma.invitation.findUniqueOrThrow({
      where: { id },
      include: {
        template: { select: { id: true, name: true, thumbnailUrl: true } },
        collaborators: { include: { user: { select: { id: true, email: true, name: true } } } },
      },
    });
  }

  // Slug hien tai cua thiep: slug cu (da doi) tra ve slug moi, khong co thi giu nguyen.
  private async currentSlug(slug: string): Promise<string> {
    const alias = await this.prisma.invitationSlugAlias.findUnique({
      where: { slug },
      select: { invitation: { select: { slug: true } } },
    });
    return alias?.invitation.slug ?? slug;
  }

  // Guest-facing - hoan toan public, khong qua JwtAuthGuard (xem @Public() o controller).
  // Tang view_count moi lan xem. Het han muc luot xem thi thiep VAN mo cho khach, chi bao chu thiep.
  // Link cu (slug da doi) van mo duoc: ban ghi tra ve co slug moi, frontend tu chuyen duong dan.
  async findBySlug(slug: string) {
    const invitation =
      (await this.prisma.invitation.findUnique({ where: { slug } })) ??
      (await this.prisma.invitation.findUnique({ where: { slug: await this.currentSlug(slug) } }));
    if (!invitation || invitation.status !== InvitationStatus.PUBLISHED) {
      throw new NotFoundException('Thiệp không tồn tại hoặc chưa được công bố');
    }
    if (invitation.expiresAt && invitation.expiresAt < new Date()) {
      throw new NotFoundException('Thiệp đã hết hạn hiển thị');
    }

    await this.prisma.invitation.update({
      where: { id: invitation.id },
      data: { viewCount: { increment: 1 } },
    });
    // Khong cho: khach khong phai doi, loi o day khong lam hong viec mo thiep
    void this.notifyViewUsage(invitation.userId);

    // Chi nhung truong trang thiep can: khong lo ma chu thiep, luot xem, han goi
    const { id, slug: currentSlug, title, templateId, eventDate, location, profileJson, contentJson } = invitation;
    return {
      id, slug: currentSlug, title, templateId, eventDate, location, profileJson, contentJson,
      hideBranding: await this.hidesBranding(invitation),
    };
  }

  // Bao chu thiep khi tong luot xem cac thiep cham 80% va 100% han muc (goi + mua them).
  // Id thong bao gan voi moc va han muc: moi moc bao mot lan, mua them / len goi thi bao lai theo moc moi.
  private async notifyViewUsage(ownerId: string) {
    try {
      const owner = await this.prisma.user.findUnique({
        where: { id: ownerId },
        select: { bonusViews: true, plan: { select: { maxViews: true } } },
      });
      const max = owner?.plan?.maxViews ?? 0;
      if (!owner || max <= 0) return;
      const limit = max + owner.bonusViews;
      const { _sum } = await this.prisma.invitation.aggregate({ where: { userId: ownerId }, _sum: { viewCount: true } });
      const views = _sum.viewCount ?? 0;
      const mark = views >= limit ? 100 : views >= limit * 0.8 ? 80 : null;
      if (!mark) return;

      const id = `views-${mark}-${limit}-${ownerId}`;
      if (await this.prisma.notification.findUnique({ where: { id }, select: { id: true } })) return;
      await this.notifications.create({
        id,
        userId: ownerId,
        type: NotificationType.PAYMENT,
        title: mark === 100 ? 'Tài khoản đã dùng hết lượt xem' : 'Tài khoản đã dùng 80% lượt xem',
        body: `Đã dùng ${formatVnNumber(views)} / ${formatVnNumber(limit)} lượt xem. Khách vẫn mở được thiệp; hãy mua thêm lượt xem hoặc nâng cấp gói.`,
        link: '/dashboard/addons',
      });
    } catch (err) {
      // Hai khach mo thiep cung luc: thong bao da duoc tao
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') return;
      this.logger.warn(`Không kiểm tra được lượt xem của ${ownerId}: ${(err as Error).message}`);
    }
  }

  // An logo / chu "Made with Wedify" o trang xem thiep: chu thiep bat cong tac trong trinh thiet ke
  // (canvasSettings.viewer.hideBranding) VA goi hien tai con han co hasWatermarkRemoval.
  // Kiem tra o day de khong lach duoc bang cach tu sua contentJson.
  private async hidesBranding(invitation: { userId: string; contentJson: Prisma.JsonValue }) {
    const content = (invitation.contentJson ?? {}) as { canvasSettings?: { viewer?: { hideBranding?: unknown } } };
    if (content.canvasSettings?.viewer?.hideBranding !== true) return false;
    const owner = await this.prisma.user.findUnique({
      where: { id: invitation.userId },
      select: { planExpiresAt: true, plan: { select: { tier: true, hasWatermarkRemoval: true } } },
    });
    if (!owner?.plan?.hasWatermarkRemoval) return false;
    const expired = owner.plan.tier !== PlanTier.FREE && owner.planExpiresAt !== null && owner.planExpiresAt < new Date();
    return !expired;
  }

  // Open Graph cho link thiep: uu tien profileJson.share do chu thiep tu dat, con lai lay ten thiep
  // va anh chup trong thiep. Khong tang viewCount (bot cua Messenger/Zalo goi lien tuc).
  async getShareInfo(slug: string) {
    const invitation = await this.prisma.invitation.findUnique({
      where: { slug: await this.currentSlug(slug) },
      select: {
        title: true,
        status: true,
        eventDate: true,
        profileJson: true,
        contentJson: true,
        template: { select: { thumbnailUrl: true } },
      },
    });
    if (!invitation || invitation.status !== InvitationStatus.PUBLISHED) {
      throw new NotFoundException('Thiệp không tồn tại hoặc chưa được công bố');
    }
    const profile = (invitation.profileJson ?? {}) as Record<string, unknown>;
    const share = (profile.share ?? {}) as Record<string, unknown>;
    const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : null);
    return {
      title: text(share.title) ?? invitation.title,
      description: text(share.description),
      imageUrl:
        text(share.imageUrl) ??
        cardPhoto(invitation.contentJson) ??
        this.profileCover(profile) ??
        invitation.template?.thumbnailUrl ??
        null,
      eventDate: invitation.eventDate,
    };
  }

  // Anh dau tien trong ho so cuoi (thu tu chon anh giong invitationCover o frontend)
  private profileCover(profile: Record<string, unknown>): string | null {
    const photos = (profile.photos ?? profile.gallery) as unknown;
    if (Array.isArray(photos) && typeof photos[0] === 'string') return photos[0];
    const hero = photos && typeof photos === 'object' ? (photos as { hero?: unknown }).hero : null;
    return typeof hero === 'string' ? hero : null;
  }

  async update(id: string, userId: string, dto: UpdateInvitationDto) {
    await this.assertAccess(id, userId);
    if (dto.contentJson) {
      const { userId: ownerId } = await this.prisma.invitation.findUniqueOrThrow({ where: { id }, select: { userId: true } });
      await this.assertImageRoom(ownerId, dto.contentJson, async () =>
        (await this.prisma.invitation.findUniqueOrThrow({ where: { id }, select: { contentJson: true } })).contentJson,
      );
    }
    const validTemplateId = await this.resolveTemplateId(dto.templateId);

    return this.prisma.invitation.update({
      where: { id },
      data: {
        ...dto,
        templateId: validTemplateId,
        eventDate: dto.eventDate ? new Date(dto.eventDate) : undefined,
        profileJson: dto.profileJson ? (dto.profileJson as never) : undefined,
        contentJson: dto.contentJson as never,
      },
    });
  }

  // Ly do khong dung duoc slug nay cho thiep id (null = dung duoc)
  private async slugProblem(id: string, slug: string): Promise<string | null> {
    if (slug.length < SLUG_MIN_LENGTH) return `Đường dẫn cần ít nhất ${SLUG_MIN_LENGTH} ký tự (chữ không dấu hoặc số)`;
    if (RESERVED_SLUGS.has(slug)) return 'Đường dẫn này dành cho hệ thống, hãy chọn tên khác';
    const [invitation, alias] = await Promise.all([
      this.prisma.invitation.findUnique({ where: { slug }, select: { id: true } }),
      this.prisma.invitationSlugAlias.findUnique({ where: { slug }, select: { invitationId: true } }),
    ]);
    if ((invitation && invitation.id !== id) || (alias && alias.invitationId !== id)) {
      return 'Đường dẫn này đã có thiệp khác dùng';
    }
    return null;
  }

  async checkSlug(id: string, userId: string, raw: string) {
    await this.assertAccess(id, userId);
    const slug = normalizeSlug(raw ?? '');
    const reason = await this.slugProblem(id, slug);
    return { slug, available: !reason, reason };
  }

  // Doi duong dan cong khai. Slug cu thanh alias de link da gui cho khach van mo duoc.
  async changeSlug(id: string, userId: string, raw: string) {
    const role = await this.assertAccess(id, userId);
    if (role === CollaboratorRole.EDITOR) {
      throw new ForbiddenException('Chỉ chủ thiệp mới có thể đổi đường dẫn');
    }
    const slug = normalizeSlug(raw);
    const current = await this.prisma.invitation.findUniqueOrThrow({ where: { id }, select: { slug: true } });
    if (current.slug === slug) return this.prisma.invitation.findUniqueOrThrow({ where: { id } });

    const reason = await this.slugProblem(id, slug);
    if (reason) throw new BadRequestException(reason);

    try {
      return await this.prisma.$transaction(async (tx) => {
        // Dat lai mot slug cu cua chinh thiep nay: bo alias do
        await tx.invitationSlugAlias.deleteMany({ where: { slug } });
        await tx.invitationSlugAlias.create({ data: { slug: current.slug, invitationId: id } });
        const aliases = await tx.invitationSlugAlias.findMany({
          where: { invitationId: id },
          orderBy: { createdAt: 'desc' },
          select: { id: true },
        });
        if (aliases.length > MAX_SLUG_ALIASES) {
          await tx.invitationSlugAlias.deleteMany({
            where: { id: { in: aliases.slice(MAX_SLUG_ALIASES).map((a) => a.id) } },
          });
        }
        return tx.invitation.update({ where: { id }, data: { slug } });
      });
    } catch (err) {
      // Hai nguoi cung dat mot slug cung luc
      if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
        throw new BadRequestException('Đường dẫn này đã có thiệp khác dùng');
      }
      throw err;
    }
  }

  async publish(id: string, userId: string) {
    const role = await this.assertAccess(id, userId);
    if (role === CollaboratorRole.EDITOR) {
      throw new ForbiddenException('Chỉ chủ thiệp mới có thể công bố thiệp');
    }

    const invitation = await this.prisma.invitation.findUniqueOrThrow({
      where: { id },
      include: { user: { include: { plan: true } } },
    });
    const months = invitation.user.plan?.storageDurationMonths ?? 6;
    const expiresAt = new Date();
    expiresAt.setMonth(expiresAt.getMonth() + months);

    return this.prisma.invitation.update({
      where: { id },
      data: { status: InvitationStatus.PUBLISHED, expiresAt },
    });
  }

  async unpublish(id: string, userId: string) {
    const role = await this.assertAccess(id, userId);
    if (role === CollaboratorRole.EDITOR) {
      throw new ForbiddenException('Chỉ chủ thiệp mới có thể tắt công khai thiệp');
    }
    return this.prisma.invitation.update({
      where: { id },
      data: { status: InvitationStatus.DRAFT },
    });
  }

  async remove(id: string, userId: string) {
    const role = await this.assertAccess(id, userId);
    if (role !== 'OWNER') {
      throw new ForbiddenException('Chỉ chủ thiệp mới có thể xóa thiệp');
    }
    return this.prisma.invitation.delete({ where: { id } });
  }

  // Tong hop moi tuong tac khach da de lai tren thiep (host xem): qua nhan duoc tu ai, ai tham du,
  // loi chuc, khach moi... Chi chu thiep / nguoi duoc chia se quyen moi xem duoc.
  async getActivity(id: string, userId: string) {
    await this.assertAccess(id, userId);

    const [invitation, gifts, guests, wishes, giftItems] = await Promise.all([
      this.prisma.invitation.findUniqueOrThrow({
        where: { id },
        select: { id: true, title: true, slug: true, status: true, viewCount: true, eventDate: true },
      }),
      this.prisma.gift.findMany({
        where: { invitationId: id },
        orderBy: { createdAt: 'desc' },
        include: { giftItem: { select: { name: true, emoji: true } }, guest: { select: { name: true } } },
      }),
      this.prisma.guest.findMany({
        where: { invitationId: id },
        orderBy: { createdAt: 'desc' },
        include: { rsvp: true },
      }),
      this.prisma.wish.findMany({ where: { invitationId: id }, orderBy: { createdAt: 'desc' } }),
      this.prisma.giftItem.findMany({ select: { code: true, name: true, emoji: true } }),
    ]);

    const itemByCode = new Map(giftItems.map((item) => [item.code, item]));

    const virtualGifts = gifts.filter((g) => g.type === GiftType.VIRTUAL_GIFT);
    const bankGifts = gifts.filter((g) => g.type === GiftType.BANK_QR);

    const answered = guests.filter((g) => g.rsvp && g.rsvp.status !== RsvpStatus.PENDING);
    const attending = answered.filter((g) => g.rsvp!.status === RsvpStatus.ATTENDING);
    const companions = attending.reduce((sum, g) => sum + (g.rsvp!.numberOfCompanions ?? 0), 0);

    return {
      invitation,
      summary: {
        views: invitation.viewCount,
        wishes: wishes.length,
        guests: guests.length,
        guestsViewed: guests.filter((g) => g.viewedAt).length,
        gifts: virtualGifts.length,
        giftHearts: virtualGifts.reduce((sum, g) => sum + g.hearts, 0),
        giftValueVnd: virtualGifts.reduce((sum, g) => sum + g.amount, 0),
        bankTransfers: bankGifts.length,
        bankTransferVnd: bankGifts.reduce((sum, g) => sum + g.amount, 0),
        rsvpAttending: attending.length,
        rsvpNotAttending: answered.length - attending.length,
        rsvpCompanions: companions,
        // Tong so nguoi du kien den (nguoi xac nhan + nguoi di cung)
        expectedPeople: attending.length + companions,
      },
      gifts: gifts.map((g) => ({
        id: g.id,
        type: g.type,
        senderName: g.senderName ?? g.guest?.name ?? 'Ẩn danh',
        giftName: g.giftItem?.name ?? (g.type === GiftType.BANK_QR ? 'Chuyển khoản' : 'Quà tặng'),
        emoji: g.giftItem?.emoji ?? (g.type === GiftType.BANK_QR ? '💵' : '🎁'),
        hearts: g.hearts,
        amount: g.amount,
        message: g.message,
        createdAt: g.createdAt,
      })),
      rsvps: answered
        .sort((a, b) => (b.rsvp!.respondedAt?.getTime() ?? 0) - (a.rsvp!.respondedAt?.getTime() ?? 0))
        .map((g) => ({
          id: g.id,
          name: g.name,
          honorific: g.honorific,
          status: g.rsvp!.status,
          companions: g.rsvp!.numberOfCompanions,
          note: g.rsvp!.note,
          respondedAt: g.rsvp!.respondedAt,
        })),
      wishes: wishes.map((w) => ({
        id: w.id,
        guestName: w.guestName,
        message: w.message,
        isHidden: w.isHidden,
        createdAt: w.createdAt,
        gift: w.giftCode ? (itemByCode.get(w.giftCode) ?? { code: w.giftCode, name: 'Quà tặng', emoji: '🎁' }) : null,
      })),
      guests: guests.map((g) => ({
        id: g.id,
        name: g.name,
        honorific: g.honorific,
        group: g.group,
        sentAt: g.sentAt,
        viewedAt: g.viewedAt,
        rsvpStatus: g.rsvp?.status ?? RsvpStatus.PENDING,
      })),
    };
  }

  // ---- Collaboration (muc 3.11) ----

  async addCollaborator(id: string, userId: string, dto: AddCollaboratorDto) {
    const role = await this.assertAccess(id, userId);
    if (role !== 'OWNER') {
      throw new ForbiddenException('Chỉ chủ thiệp mới có thể mời người quản lý chung');
    }

    const targetUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });
    if (!targetUser) {
      throw new NotFoundException('Không tìm thấy người dùng với email này');
    }

    return this.prisma.invitationCollaborator.upsert({
      where: { invitationId_userId: { invitationId: id, userId: targetUser.id } },
      update: { role: dto.role ?? CollaboratorRole.EDITOR },
      create: {
        invitationId: id,
        userId: targetUser.id,
        role: dto.role ?? CollaboratorRole.EDITOR,
      },
    });
  }

  async removeCollaborator(id: string, userId: string, collaboratorUserId: string) {
    const role = await this.assertAccess(id, userId);
    if (role !== 'OWNER') {
      throw new ForbiddenException('Chỉ chủ thiệp mới có thể gỡ người quản lý chung');
    }
    return this.prisma.invitationCollaborator.delete({
      where: {
        invitationId_userId: { invitationId: id, userId: collaboratorUserId },
      },
    });
  }
}
