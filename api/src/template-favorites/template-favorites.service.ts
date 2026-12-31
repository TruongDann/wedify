import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TEMPLATE_KEY_PATTERN } from './dto/import-favorites.dto';

// Một tài khoản lưu tối đa ngần này mẫu yêu thích
const MAX_FAVORITES = 200;

@Injectable()
export class TemplateFavoritesService {
  constructor(private prisma: PrismaService) {}

  /** Danh sách mã mẫu, mới lưu trước. */
  async list(userId: string): Promise<string[]> {
    const rows = await this.prisma.templateFavorite.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: { templateKey: true },
    });
    return rows.map((row) => row.templateKey);
  }

  async add(userId: string, templateKey: string) {
    this.assertKey(templateKey);
    const count = await this.prisma.templateFavorite.count({ where: { userId } });
    if (count >= MAX_FAVORITES) throw new BadRequestException(`Chỉ lưu được tối đa ${MAX_FAVORITES} mẫu yêu thích`);
    await this.prisma.templateFavorite.upsert({
      where: { userId_templateKey: { userId, templateKey } },
      update: {},
      create: { userId, templateKey },
    });
    return this.list(userId);
  }

  async remove(userId: string, templateKey: string) {
    this.assertKey(templateKey);
    await this.prisma.templateFavorite.deleteMany({ where: { userId, templateKey } });
    return this.list(userId);
  }

  async import(userId: string, templateKeys: string[]) {
    const existing = new Set(await this.list(userId));
    const room = Math.max(0, MAX_FAVORITES - existing.size);
    const fresh = [...new Set(templateKeys)].filter((key) => !existing.has(key)).slice(0, room);
    if (fresh.length) {
      await this.prisma.templateFavorite.createMany({
        data: fresh.map((templateKey) => ({ userId, templateKey })),
        skipDuplicates: true,
      });
    }
    return this.list(userId);
  }

  private assertKey(templateKey: string) {
    if (!TEMPLATE_KEY_PATTERN.test(templateKey)) throw new BadRequestException('Mã mẫu không hợp lệ');
  }
}
