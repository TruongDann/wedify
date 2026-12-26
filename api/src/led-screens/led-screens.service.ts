import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PlanTier, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLedScreenDto, LedContentDto, LedElementDto, LedKind, LedPageDto, SaveLedScreenDto } from './dto/led-screen.dto';

/** Số màn hình / số video tối đa mỗi tài khoản, đếm riêng từng loại */
const FREE_SCREENS = 3;
const PAID_SCREENS = 20;

/** Khác nhau giữa hai loại: tên gọi trong thông báo và nội dung khi tạo mới */
const KINDS: Record<LedKind, { noun: string; title: string; theme: SaveLedScreenDto['theme']; eyebrow: string; footer: string; textColor: string; accentColor: string }> = {
  led: {
    noun: 'màn hình',
    title: 'Màn hình',
    theme: 'fan-moon',
    eyebrow: 'Lễ thành hôn',
    footer: 'Cảm ơn quý khách đã đến chung vui',
    textColor: '#fff6de',
    accentColor: '#f6d68c',
  },
  video: {
    noun: 'video',
    title: 'Video dạm ngõ',
    theme: 'paper-red',
    eyebrow: 'Lễ dạm ngõ',
    footer: '',
    textColor: '#8a1218',
    accentColor: '#7a2a0c',
  },
};

const kindOf = (value: string | undefined): LedKind => (value === 'video' ? 'video' : 'led');

/** Video luôn 16:9 Full HD, một trang; bản 4K do trình duyệt phóng lúc xuất. */
const fitKind = (kind: LedKind, dto: SaveLedScreenDto): SaveLedScreenDto =>
  kind === 'video'
    ? { ...dto, aspect: '16:9', width: 1920, height: 1080, content: { ...dto.content, pages: undefined, duration: undefined, transition: undefined } }
    : dto;

const select = {
  id: true,
  kind: true,
  title: true,
  aspect: true,
  width: true,
  height: true,
  theme: true,
  content: true,
  upgradedAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.LedScreenSelect;

/** "2026-12-20T18:00" -> "20.12.2026" */
const formatProfileDate = (value: string) => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  return match ? `${match[3]}.${match[2]}.${match[1]}` : '';
};

const round1 = (value: number) => Math.round(value * 10) / 10;

const round2 = (value: number) => Math.round(value * 100) / 100;

/** Chỉ lưu đúng các trường của phần tử, làm tròn số cho gọn */
/** Chỉ giữ các số đã biết (làm tròn) của một nhóm thuộc tính */
const pick = <T extends object, K extends keyof T>(source: T, keys: K[]) =>
  Object.fromEntries(keys.map((key) => [key, round2(source[key] as number)])) as Pick<T, K>;

const toElement = (el: LedElementDto): LedElementDto => ({
  id: el.id,
  kind: el.kind,
  text: el.text,
  x: round2(el.x),
  y: round2(el.y),
  width: round2(el.width),
  size: round2(el.size),
  font: el.font.trim(),
  color: el.color.toLowerCase(),
  weight: el.weight,
  italic: el.italic,
  align: el.align,
  spacing: round2(el.spacing),
  lineHeight: round2(el.lineHeight),
  upper: el.upper,
  shadow: el.shadow,
  box: el.box,
  opacity: round2(el.opacity),
  rotation: round1(el.rotation),
  ...(el.tone ? { tone: el.tone } : {}),
  ...(el.field ? { field: el.field } : {}),
  ...(el.groupId ? { groupId: el.groupId } : {}),
  ...(el.locked ? { locked: true } : {}),
  ...(el.decoration && el.decoration !== 'none' ? { decoration: el.decoration } : {}),
  ...(el.background && el.background !== 'transparent' ? { background: el.background } : {}),
  ...(el.padding ? { padding: pick(el.padding, ['top', 'right', 'bottom', 'left']) } : {}),
  ...(el.border ? { border: { ...pick(el.border, ['width']), color: el.border.color, style: el.border.style, position: el.border.position } } : {}),
  ...(el.radius ? { radius: pick(el.radius, ['topLeft', 'topRight', 'bottomLeft', 'bottomRight']) } : {}),
  ...(el.dropShadow
    ? { dropShadow: { enabled: el.dropShadow.enabled, ...pick(el.dropShadow, ['x', 'y', 'blur']), color: el.dropShadow.color } }
    : {}),
  ...(el.effect
    ? {
        effect: {
          type: el.effect.type,
          ...pick(el.effect, ['offset', 'direction', 'blur', 'transparency', 'intensity', 'spread', 'curveAmount']),
          roundness: round2(el.effect.roundness ?? 0),
          color: el.effect.color,
        },
      }
    : {}),
  ...(el.animation
    ? {
        animation: {
          enabled: el.animation.enabled,
          continuous: el.animation.continuous,
          type: el.animation.type,
          ...(el.animation.duration !== undefined ? { duration: round2(el.animation.duration) } : {}),
          ...(el.animation.delay !== undefined ? { delay: round2(el.animation.delay) } : {}),
        },
      }
    : {}),
});

const toPage = (page: LedPageDto): LedPageDto => ({
  id: page.id,
  theme: page.theme,
  backdrop: page.backdrop ?? '',
  backdropX: round1(page.backdropX ?? 50),
  backdropY: round1(page.backdropY ?? 50),
  effect: page.effect ?? 'sparkle',
  textX: round1(page.textX ?? 50),
  textY: round1(page.textY ?? 50),
  textWidth: round1(page.textWidth ?? 88),
  fontScale: round2(page.fontScale ?? 1),
  textColor: page.textColor.toLowerCase(),
  accentColor: page.accentColor.toLowerCase(),
  duration: round1(page.duration),
  texts: page.texts.map(toElement),
});

const toData = (dto: SaveLedScreenDto) => ({
  title: dto.title.trim(),
  aspect: dto.aspect,
  width: dto.width,
  height: dto.height,
  theme: dto.theme,
  content: {
    layout: dto.content.layout ?? 'script',
    monogram: (dto.content.monogram ?? '').trim(),
    backdrop: dto.content.backdrop ?? '',
    backdropX: round1(dto.content.backdropX ?? 50),
    backdropY: round1(dto.content.backdropY ?? 50),
    effect: dto.content.effect ?? 'sparkle',
    textX: round1(dto.content.textX ?? 50),
    textY: round1(dto.content.textY ?? 50),
    textWidth: round1(dto.content.textWidth ?? 88),
    panel: dto.content.panel ?? 'none',
    eyebrow: dto.content.eyebrow.trim(),
    groom: dto.content.groom.trim(),
    bride: dto.content.bride.trim(),
    joiner: dto.content.joiner.trim(),
    date: dto.content.date.trim(),
    footer: dto.content.footer.trim(),
    textColor: dto.content.textColor.toLowerCase(),
    accentColor: dto.content.accentColor.toLowerCase(),
    fontScale: Math.round(dto.content.fontScale * 100) / 100,
    ...(dto.content.texts ? { texts: dto.content.texts.map(toElement) } : {}),
    ...(dto.content.duration ? { duration: round1(dto.content.duration) } : {}),
    ...(dto.content.transition ? { transition: dto.content.transition } : {}),
    ...(dto.content.pages?.length ? { pages: dto.content.pages.map(toPage) } : {}),
    ...(dto.content.music
      ? {
          music: {
            tracks: dto.content.music.tracks.map((track) => ({
              id: track.id,
              name: track.name.trim(),
              ...(track.artist?.trim() ? { artist: track.artist.trim() } : {}),
              src: track.src,
            })),
            repeat: dto.content.music.repeat,
            shuffle: dto.content.music.shuffle,
            volume: dto.content.music.volume,
          },
        }
      : {}),
  } satisfies LedContentDto as unknown as Prisma.InputJsonObject,
});

@Injectable()
export class LedScreensService {
  constructor(private prisma: PrismaService) {}

  findMine(userId: string, kind: LedKind = 'led') {
    return this.prisma.ledScreen.findMany({ where: { userId, kind }, orderBy: { updatedAt: 'desc' }, select });
  }

  /** Đã dùng bao nhiêu trên giới hạn của gói (không tính bản đã nâng cấp lẻ). Gói trả phí hết hạn thì tính như gói Free. */
  async quota(userId: string, kind: LedKind = 'led') {
    const [used, user] = await Promise.all([
      this.prisma.ledScreen.count({ where: { userId, kind, upgradedAt: null } }),
      this.prisma.user.findUnique({ where: { id: userId }, select: { planExpiresAt: true, plan: { select: { tier: true } } } }),
    ]);
    const tier = user?.plan?.tier ?? PlanTier.FREE;
    const expired = !!user?.planExpiresAt && user.planExpiresAt < new Date();
    const free = tier === PlanTier.FREE || expired;
    return { used, limit: free ? FREE_SCREENS : PAID_SCREENS, free };
  }

  async findOne(userId: string, id: string) {
    const screen = await this.prisma.ledScreen.findFirst({ where: { id, userId }, select });
    if (!screen) throw new NotFoundException('Không tìm thấy màn hình');
    return screen;
  }

  /** Không gửi screen: tạo khung 16:9 với nền mặc định của loại đó, tên và ngày lấy từ hồ sơ cưới. */
  async create(userId: string, dto: CreateLedScreenDto) {
    const kind = dto.kind ?? 'led';
    const preset = KINDS[kind];
    const { used: count, limit, free } = await this.quota(userId, kind);
    if (count >= limit) {
      throw new BadRequestException(
        free
          ? `Gói Free tạo tối đa ${limit} ${preset.noun}. Nâng cấp một ${preset.noun} đang có, nâng cấp gói hoặc xoá bớt để tạo tiếp.`
          : `Mỗi tài khoản tạo tối đa ${limit} ${preset.noun}. Nâng cấp một ${preset.noun} đang có hoặc xoá bớt để tạo tiếp.`,
      );
    }
    let data: ReturnType<typeof toData>;
    if (dto.screen) {
      data = toData(fitKind(kind, dto.screen));
    } else {
      const profile = await this.prisma.weddingProfile.findUnique({
        where: { userId },
        select: { brideName: true, groomName: true, weddingDate: true },
      });
      data = toData({
        title: `${preset.title} ${count + 1}`,
        aspect: '16:9',
        width: 1920,
        height: 1080,
        theme: preset.theme,
        content: {
          layout: 'script',
          eyebrow: preset.eyebrow,
          groom: profile?.groomName || 'Chú rể',
          bride: profile?.brideName || 'Cô dâu',
          joiner: '&',
          date: formatProfileDate(profile?.weddingDate ?? ''),
          footer: preset.footer,
          textColor: preset.textColor,
          accentColor: preset.accentColor,
          fontScale: 1,
        },
      });
    }
    return this.prisma.ledScreen.create({ data: { userId, kind, ...data }, select });
  }

  async update(userId: string, id: string, dto: SaveLedScreenDto) {
    const current = await this.findOne(userId, id);
    await this.prisma.ledScreen.updateMany({ where: { id, userId }, data: toData(fitKind(kindOf(current.kind), dto)) });
    return this.findOne(userId, id);
  }

  async remove(userId: string, id: string) {
    const result = await this.prisma.ledScreen.deleteMany({ where: { id, userId } });
    if (result.count === 0) throw new NotFoundException('Không tìm thấy màn hình');
    return { deleted: true };
  }

  /** Dữ liệu trình chiếu công khai: ai có link (id ngẫu nhiên) đều mở được, không lộ chủ sở hữu. */
  async display(id: string) {
    const screen = await this.prisma.ledScreen.findUnique({
      where: { id },
      select: { id: true, title: true, aspect: true, width: true, height: true, theme: true, content: true, updatedAt: true },
    });
    if (!screen) throw new NotFoundException('Không tìm thấy màn hình');
    return screen;
  }
}
