import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../auth/strategies/jwt.strategy';
import { ImportFavoritesDto } from './dto/import-favorites.dto';
import { TemplateFavoritesService } from './template-favorites.service';

// Mọi route trả về danh sách mã mẫu yêu thích mới nhất (string[]) để giao diện đồng bộ lại.
@ApiTags('template-favorites')
@ApiBearerAuth()
@Controller('template-favorites')
export class TemplateFavoritesController {
  constructor(private favoritesService: TemplateFavoritesService) {}

  @Get()
  list(@CurrentUser() user: JwtPayload) {
    return this.favoritesService.list(user.sub);
  }

  @Post('import')
  import(@CurrentUser() user: JwtPayload, @Body() dto: ImportFavoritesDto) {
    return this.favoritesService.import(user.sub, dto.templateKeys);
  }

  @Put(':templateKey')
  add(@CurrentUser() user: JwtPayload, @Param('templateKey') templateKey: string) {
    return this.favoritesService.add(user.sub, templateKey);
  }

  @Delete(':templateKey')
  remove(@CurrentUser() user: JwtPayload, @Param('templateKey') templateKey: string) {
    return this.favoritesService.remove(user.sub, templateKey);
  }
}
