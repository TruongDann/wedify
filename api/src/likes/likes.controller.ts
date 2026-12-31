import { Body, Controller, Get, HttpCode, Param, Post, Query } from '@nestjs/common';
import { ApiQuery, ApiTags } from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import { RateLimit } from '../common/security/rate-limit.guard';
import { SetLikeDto } from './dto/set-like.dto';
import { LikesService } from './likes.service';

@ApiTags('likes')
@Controller('invitations/by-slug/:slug/likes')
export class LikesController {
  constructor(private likesService: LikesService) {}

  @Public()
  @Get()
  @ApiQuery({ name: 'visitorId', required: false })
  get(@Param('slug') slug: string, @Query('visitorId') visitorId?: string) {
    return this.likesService.getBySlug(slug, visitorId);
  }

  @Public()
  @RateLimit(120, 600)
  @Post()
  @HttpCode(200)
  set(@Param('slug') slug: string, @Body() dto: SetLikeDto) {
    return this.likesService.setBySlug(slug, dto.visitorId, dto.liked);
  }
}
