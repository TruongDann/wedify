import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { SupportTicketStatus, UserRole } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { JwtPayload } from '../auth/strategies/jwt.strategy';
import { CreateSupportTicketDto, SupportMessageDto, UpdateSupportTicketDto } from './dto/support.dto';
import { SupportService } from './support.service';

@ApiTags('support')
@ApiBearerAuth()
@Controller('support/tickets')
export class SupportController {
  constructor(private support: SupportService) {}

  @Get()
  findMine(@CurrentUser() user: JwtPayload) {
    return this.support.findMine(user.sub);
  }

  @Post()
  create(@CurrentUser() user: JwtPayload, @Body() dto: CreateSupportTicketDto) {
    return this.support.create(user.sub, dto);
  }

  @Get(':id')
  findOne(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.support.findOneForUser(user.sub, id);
  }

  @Post(':id/messages')
  reply(@CurrentUser() user: JwtPayload, @Param('id') id: string, @Body() dto: SupportMessageDto) {
    return this.support.replyAsUser(user.sub, id, dto);
  }

  @Post(':id/close')
  close(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.support.closeByUser(user.sub, id);
  }
}

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin/support/tickets')
export class AdminSupportController {
  constructor(private support: SupportService) {}

  @Get()
  @ApiQuery({ name: 'status', enum: SupportTicketStatus, required: false })
  @ApiQuery({ name: 'page', required: false })
  findAll(@Query('status') status?: SupportTicketStatus, @Query('page') page?: string) {
    return this.support.findAll(status, Math.max(1, Number(page) || 1));
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.support.findOneForAdmin(id);
  }

  @Post(':id/messages')
  reply(@CurrentUser() user: JwtPayload, @Param('id') id: string, @Body() dto: SupportMessageDto) {
    return this.support.replyAsStaff(user.sub, id, dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateSupportTicketDto) {
    return this.support.updateStatus(id, dto.status);
  }
}
