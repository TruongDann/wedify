import { Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { NotificationType } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../auth/strategies/jwt.strategy';
import { NotificationsService } from './notifications.service';

@ApiTags('notifications')
@ApiBearerAuth()
@Controller('notifications')
export class NotificationsController {
  constructor(private notifications: NotificationsService) {}

  @Get()
  @ApiQuery({ name: 'type', enum: NotificationType, required: false })
  @ApiQuery({ name: 'unread', required: false, description: '1 = chỉ thông báo chưa đọc' })
  @ApiQuery({ name: 'page', required: false })
  findMine(
    @CurrentUser() user: JwtPayload,
    @Query('type') type?: NotificationType,
    @Query('unread') unread?: string,
    @Query('page') page?: string,
  ) {
    return this.notifications.findMine(user.sub, {
      type,
      unread: unread === '1' || unread === 'true',
      page: Number(page) || 1,
    });
  }

  @Get('unread-count')
  async unreadCount(@CurrentUser() user: JwtPayload) {
    return { unreadCount: await this.notifications.unreadCount(user.sub) };
  }

  @Post('read-all')
  @ApiQuery({ name: 'type', enum: NotificationType, required: false })
  markAllRead(@CurrentUser() user: JwtPayload, @Query('type') type?: NotificationType) {
    return this.notifications.markAllRead(user.sub, type);
  }

  @Patch(':id/read')
  markRead(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.notifications.markRead(user.sub, id);
  }
}
