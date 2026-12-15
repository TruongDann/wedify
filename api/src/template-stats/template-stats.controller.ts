import { BadRequestException, Controller, Get, HttpCode, Param, Post } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import { Client, type ClientInfo } from '../auth/decorators/client-info.decorator';
import { TemplateStatsService, type TemplateStatKind } from './template-stats.service';

const KINDS: TemplateStatKind[] = ['view', 'use'];

// Công khai: trang mẫu hiển thị cho cả khách chưa đăng nhập
@ApiTags('template-stats')
@Public()
@Controller('template-stats')
export class TemplateStatsController {
  constructor(private statsService: TemplateStatsService) {}

  @Get()
  all() {
    return this.statsService.all();
  }

  @Get(':templateKey')
  one(@Param('templateKey') templateKey: string) {
    return this.statsService.one(templateKey);
  }

  /** kind = view (mở trang chi tiết) hoặc use (bấm "Dùng mẫu"). */
  @Post(':templateKey/:kind')
  @HttpCode(200)
  record(@Param('templateKey') templateKey: string, @Param('kind') kind: string, @Client() client: ClientInfo) {
    if (!KINDS.includes(kind as TemplateStatKind)) throw new BadRequestException('Loại thống kê không hợp lệ');
    return this.statsService.record(templateKey, kind as TemplateStatKind, client.ipAddress);
  }
}
