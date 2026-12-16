import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { TEMPLATE_KEY_PATTERN } from '../template-favorites/dto/import-favorites.dto';

export interface TemplateStats {
  views: number;
  uses: number;
  likes: number;
}

export type TemplateStatKind = 'view' | 'use';

// Cùng một máy (IP) chỉ được tính một lần trong khoảng này cho mỗi mẫu
const DEDUPE_MS: Record<TemplateStatKind, number> = { view: 6 * 60 * 60 * 1000, use: 60 * 60 * 1000 };
const DEDUPE_LIMIT = 5000;
// Mẫu khai báo trong code web nên API không biết danh sách: giới hạn số dòng để không bị tạo mã rác vô hạn
const MAX_TEMPLATE_ROWS = 1000;

const EMPTY: TemplateStats = { views: 0, uses: 0, likes: 0 };

@Injectable()
export class TemplateStatsService {
  private recent = new Map<string, number>();

  constructor(private prisma: PrismaService) {}

  /** Thống kê mọi mẫu đã có lượt xem / dùng / thích, theo mã mẫu. */
  async all(): Promise<Record<string, TemplateStats>> {
    const [rows, likes] = await Promise.all([
      this.prisma.templateStat.findMany({ select: { templateKey: true, viewCount: true, useCount: true } }),
      this.prisma.templateFavorite.groupBy({ by: ['templateKey'], _count: { _all: true } }),
    ]);
    const result: Record<string, TemplateStats> = {};
    for (const row of rows) result[row.templateKey] = { views: row.viewCount, uses: row.useCount, likes: 0 };
    for (const like of likes) {
      result[like.templateKey] = { ...(result[like.templateKey] ?? EMPTY), likes: like._count._all };
    }
    return result;
  }

  async one(templateKey: string): Promise<TemplateStats> {
    this.assertKey(templateKey);
    const [row, likes] = await Promise.all([
      this.prisma.templateStat.findUnique({ where: { templateKey } }),
      this.prisma.templateFavorite.count({ where: { templateKey } }),
    ]);
    return { views: row?.viewCount ?? 0, uses: row?.useCount ?? 0, likes };
  }

  /** Cộng một lượt xem / dùng; lặp lại từ cùng máy trong thời gian ngắn thì bỏ qua. */
  async record(templateKey: string, kind: TemplateStatKind, ip: string | null): Promise<TemplateStats> {
    this.assertKey(templateKey);
    if (this.isFresh(`${kind}:${templateKey}:${ip ?? '-'}`, DEDUPE_MS[kind])) {
      const field = kind === 'view' ? 'viewCount' : 'useCount';
      const exists = await this.prisma.templateStat.findUnique({ where: { templateKey }, select: { templateKey: true } });
      if (exists) {
        await this.prisma.templateStat.update({ where: { templateKey }, data: { [field]: { increment: 1 } } });
      } else if ((await this.prisma.templateStat.count()) < MAX_TEMPLATE_ROWS) {
        await this.prisma.templateStat
          .create({ data: { templateKey, [field]: 1 } })
          // Hai request cùng tạo một lúc: dòng đã có, cộng vào dòng đó
          .catch(() => this.prisma.templateStat.update({ where: { templateKey }, data: { [field]: { increment: 1 } } }));
      }
    }
    return this.one(templateKey);
  }

  /** true nếu chưa tính lượt này gần đây (và ghi nhận lại). */
  private isFresh(key: string, ttl: number) {
    const now = Date.now();
    const last = this.recent.get(key);
    if (last && now - last < ttl) return false;
    if (this.recent.size >= DEDUPE_LIMIT) {
      for (const [k, at] of this.recent) if (now - at >= DEDUPE_MS.view) this.recent.delete(k);
      if (this.recent.size >= DEDUPE_LIMIT) this.recent.clear();
    }
    this.recent.set(key, now);
    return true;
  }

  private assertKey(templateKey: string) {
    if (!TEMPLATE_KEY_PATTERN.test(templateKey)) throw new BadRequestException('Mã mẫu không hợp lệ');
  }
}
