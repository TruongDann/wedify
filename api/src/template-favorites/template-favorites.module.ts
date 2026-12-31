import { Module } from '@nestjs/common';
import { TemplateFavoritesController } from './template-favorites.controller';
import { TemplateFavoritesService } from './template-favorites.service';

@Module({
  controllers: [TemplateFavoritesController],
  providers: [TemplateFavoritesService],
})
export class TemplateFavoritesModule {}
