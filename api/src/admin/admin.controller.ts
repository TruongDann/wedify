import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { InvitationStatus, UserRole } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { JwtPayload } from '../auth/strategies/jwt.strategy';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
import { SetHiddenDto } from '../wishes/dto/set-hidden.dto';
import { AdminService } from './admin.service';
import { GrantPlanDto } from './dto/admin-commerce.dto';
import { UpdateAdminInvitationDto } from './dto/admin-invitation.dto';
import { CreateAdminUserDto, UpdateAdminUserDto } from './dto/admin-user.dto';

const toPage = (value?: string) => Math.max(1, Math.trunc(Number(value)) || 1);

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(
    private adminService: AdminService,
    private subscriptionsService: SubscriptionsService,
  ) {}

  /** `days`: khoảng thời gian của phần doanh thu (7, 30 hoặc 90 ngày gần nhất) */
  @Get('dashboard')
  @ApiQuery({ name: 'days', required: false, enum: [7, 30, 90] })
  dashboard(@Query('days') days?: string) {
    return this.adminService.dashboard(Number(days));
  }

  @Post('users')
  createUser(@Body() dto: CreateAdminUserDto) {
    return this.adminService.createUser(dto);
  }

  @Patch('users/:id')
  updateUser(@CurrentUser() actor: JwtPayload, @Param('id') id: string, @Body() dto: UpdateAdminUserDto) {
    return this.adminService.updateUser(id, dto, actor.sub);
  }

  @HttpCode(200)
  @Post('users/:id/plan')
  grantPlan(@Param('id') id: string, @Body() dto: GrantPlanDto) {
    return this.subscriptionsService.grantByAdmin(id, dto.tier, dto.months);
  }

  @Delete('users/:id')
  deleteUser(@CurrentUser() actor: JwtPayload, @Param('id') id: string) {
    return this.adminService.deleteUser(id, actor.sub);
  }

  @Get('invitations')
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'status', enum: InvitationStatus, required: false })
  @ApiQuery({ name: 'page', required: false })
  invitations(@Query('search') search?: string, @Query('status') status?: string, @Query('page') page?: string) {
    return this.adminService.invitations(search, status, toPage(page));
  }

  @Patch('invitations/:id')
  updateInvitation(@Param('id') id: string, @Body() dto: UpdateAdminInvitationDto) {
    return this.adminService.updateInvitation(id, dto.status);
  }

  @Delete('invitations/:id')
  deleteInvitation(@Param('id') id: string) {
    return this.adminService.deleteInvitation(id);
  }

  @Get('led-screens')
  @ApiQuery({ name: 'kind', enum: ['led', 'video'], required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'page', required: false })
  ledScreens(@Query('kind') kind?: string, @Query('search') search?: string, @Query('page') page?: string) {
    return this.adminService.ledScreens(kind, search, toPage(page));
  }

  @Delete('led-screens/:id')
  deleteLedScreen(@Param('id') id: string) {
    return this.adminService.deleteLedScreen(id);
  }

  @Get('gifts')
  @ApiQuery({ name: 'type', enum: ['BANK_QR', 'VIRTUAL_GIFT'], required: false })
  @ApiQuery({ name: 'page', required: false })
  gifts(@Query('type') type?: string, @Query('page') page?: string) {
    return this.adminService.gifts(type, toPage(page));
  }

  @Get('wishes')
  @ApiQuery({ name: 'hidden', enum: ['true', 'false'], required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'page', required: false })
  wishes(@Query('hidden') hidden?: string, @Query('search') search?: string, @Query('page') page?: string) {
    return this.adminService.wishes(hidden, search, toPage(page));
  }

  @Patch('wishes/:id/hidden')
  setWishHidden(@Param('id') id: string, @Body() dto: SetHiddenDto) {
    return this.adminService.setWishHidden(id, dto.isHidden);
  }

  @Delete('wishes/:id')
  deleteWish(@Param('id') id: string) {
    return this.adminService.deleteWish(id);
  }

  @Delete('affiliates/:id')
  deleteAffiliate(@Param('id') id: string) {
    return this.adminService.deleteAffiliate(id);
  }

  @Get('system/health')
  health() {
    return this.adminService.health();
  }
}
