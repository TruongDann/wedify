import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { MusicCategory, MusicTrack, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { UploadsService } from '../uploads/uploads.service';
import { CreateMusicTrackDto, UpdateMusicTrackDto } from './dto/music.dto';

const PAGE_SIZE = 20;

@Injectable()
export class MusicService {
  constructor(
    private prisma: PrismaService,
    private uploads: UploadsService,
  ) {}

  private withSrc<T extends Pick<MusicTrack, 'file'>>({ file, ...track }: T) {
    return { ...track, src: this.uploads.audioUrl(file) };
  }

  /** Thư viện cho người dùng: chỉ bài đang hiện, không kèm ghi chú quyền sử dụng */
  async list() {
    const tracks = await this.prisma.musicTrack.findMany({
      where: { isActive: true },
      orderBy: [{ name: 'asc' }, { id: 'asc' }],
      select: { id: true, name: true, artist: true, category: true, duration: true, file: true },
    });
    return tracks.map((track) => this.withSrc(track));
  }

  async adminList(options: { search?: string; category?: string; page: number }) {
    const search = options.search?.trim();
    const category = Object.values(MusicCategory).find((value) => value === options.category);
    const where: Prisma.MusicTrackWhereInput = {
      ...(category ? { category } : {}),
      ...(search ? { OR: [{ name: { contains: search } }, { artist: { contains: search } }] } : {}),
    };
    const [items, total] = await Promise.all([
      this.prisma.musicTrack.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        skip: (options.page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
      }),
      this.prisma.musicTrack.count({ where }),
    ]);
    return { items: items.map((track) => this.withSrc(track)), total, page: options.page, pageSize: PAGE_SIZE };
  }

  async create(dto: CreateMusicTrackDto) {
    if (!(await this.uploads.hasAudio(dto.file))) throw new BadRequestException('Không tìm thấy file nhạc, hãy tải lên lại');
    return this.withSrc(await this.prisma.musicTrack.create({ data: dto }));
  }

  async update(id: string, dto: UpdateMusicTrackDto) {
    await this.assertExists(id);
    return this.withSrc(await this.prisma.musicTrack.update({ where: { id }, data: dto }));
  }

  /** Chỉ gỡ khỏi thư viện. File được giữ lại để thiệp và màn hình LED đang dùng bài này vẫn có nhạc. */
  async remove(id: string) {
    await this.assertExists(id);
    await this.prisma.musicTrack.delete({ where: { id } });
    return { success: true };
  }

  private async assertExists(id: string) {
    if (!(await this.prisma.musicTrack.count({ where: { id } }))) throw new NotFoundException('Không tìm thấy bài nhạc');
  }
}
