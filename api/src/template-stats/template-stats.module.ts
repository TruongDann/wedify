import { Module } from '@nestjs/common';
import { TemplateStatsController } from './template-stats.controller';
import { TemplateStatsService } from './template-stats.service';

@Module({
  controllers: [TemplateStatsController],
  providers: [TemplateStatsService],
})
export class TemplateStatsModule {}
