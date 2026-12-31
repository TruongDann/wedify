import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CreateMusicTrackDto, UpdateMusicTrackDto } from './dto/music.dto';
import { MusicService } from './music.service';

@ApiTags('music')
@Controller('music')
export class MusicController {
  constructor(private musicService: MusicService) {}

  /** Thư viện nhạc nền (công khai: trình sửa thiệp dùng được khi chưa đăng nhập) */
  @Public()
  @Get()
  list() {
    return this.musicService.list();
  }
}

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin/music')
export class AdminMusicController {
  constructor(private musicService: MusicService) {}

  @Get()
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'category', required: false })
  @ApiQuery({ name: 'page', required: false })
  list(@Query('search') search?: string, @Query('category') category?: string, @Query('page') page?: string) {
    return this.musicService.adminList({ search, category, page: Math.max(1, Math.floor(Number(page)) || 1) });
  }

  @Post()
  create(@Body() dto: CreateMusicTrackDto) {
    return this.musicService.create(dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateMusicTrackDto) {
    return this.musicService.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.musicService.remove(id);
  }
}
