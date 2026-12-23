import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLedScreenDto, LedContentDto, LedElementDto, SaveLedScreenDto } from './dto/led-screen.dto';

/** Số màn hình tối đa mỗi tài khoản (tránh tạo hàng loạt). */
const MAX_SCREENS = 20;

const select = {
  id: true,
  title: true,
  aspect: true,
  width: true,
  height: true,
  theme: true,
  content: true,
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

  findMine(userId: string) {
    return this.prisma.ledScreen.findMany({ where: { userId }, orderBy: { updatedAt: 'desc' }, select });
  }

  async findOne(userId: string, id: string) {
    const screen = await this.prisma.ledScreen.findFirst({ where: { id, userId }, select });
    if (!screen) throw new NotFoundException('Không tìm thấy màn hình');
    return screen;
  }

  /** Không gửi screen: tạo màn hình 16:9 nền "kim tuyến vàng", tên và ngày lấy từ hồ sơ cưới. */
  async create(userId: string, dto: CreateLedScreenDto) {
    const count = await this.prisma.ledScreen.count({ where: { userId } });
    if (count >= MAX_SCREENS) {
      throw new BadRequestException(`Mỗi tài khoản tạo tối đa ${MAX_SCREENS} màn hình, hãy xoá bớt màn hình cũ`);
    }
    let data: ReturnType<typeof toData>;
    if (dto.screen) {
      data = toData(dto.screen);
    } else {
      const profile = await this.prisma.weddingProfile.findUnique({
        where: { userId },
        select: { brideName: true, groomName: true, weddingDate: true },
      });
      data = toData({
        title: `Màn hình ${count + 1}`,
        aspect: '16:9',
        width: 1920,
        height: 1080,
        theme: 'gold',
        content: {
          layout: 'script',
          eyebrow: 'Lễ thành hôn',
          groom: profile?.groomName || 'Chú rể',
          bride: profile?.brideName || 'Cô dâu',
          joiner: '&',
          date: formatProfileDate(profile?.weddingDate ?? ''),
          footer: 'Cảm ơn quý khách đã đến chung vui',
          textColor: '#fff8e7',
          accentColor: '#e8c879',
          fontScale: 1,
        },
      });
    }
    return this.prisma.ledScreen.create({ data: { userId, ...data }, select });
  }

  async update(userId: string, id: string, dto: SaveLedScreenDto) {
    const result = await this.prisma.ledScreen.updateMany({ where: { id, userId }, data: toData(dto) });
    if (result.count === 0) throw new NotFoundException('Không tìm thấy màn hình');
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
