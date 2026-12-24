import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { PlanTier, UserRole } from '@prisma/client';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { UseGuards } from '@nestjs/common';
import { SetLockedDto } from './dto/set-locked.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { UsersService } from './users.service';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../auth/strategies/jwt.strategy';

// Toan bo controller nay danh cho Admin Panel (muc 3.15) - quan ly user, khoa/mo tai khoan.
// JwtAuthGuard da gan global (app.module.ts), o day chi can them RolesGuard + @Roles(ADMIN).
@ApiTags('users (admin)')
@ApiBearerAuth()
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('me')
  getMyProfile(@CurrentUser() user: JwtPayload) {
    return this.usersService.getProfile(user.sub);
  }

  @Patch('me')
  updateMyProfile(
    @CurrentUser() user: JwtPayload,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.usersService.updateProfile(user.sub, dto);
  }

  /** Nguoi dung yeu cau xoa tai khoan: du lieu bi xoa vinh vien sau 30 ngay, huy duoc truoc thoi han */
  @HttpCode(HttpStatus.OK)
  @Post('me/deletion-request')
  requestDeletion(@CurrentUser() user: JwtPayload) {
    return this.usersService.requestDeletion(user.sub);
  }

  @Delete('me/deletion-request')
  cancelDeletion(@CurrentUser() user: JwtPayload) {
    return this.usersService.cancelDeletion(user.sub);
  }

  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get()
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'tier', enum: PlanTier, required: false })
  @ApiQuery({ name: 'state', enum: ['locked', 'admin', 'deleting'], required: false })
  @ApiQuery({ name: 'page', required: false })
  findAll(
    @Query('search') search?: string,
    @Query('tier') tier?: string,
    @Query('state') state?: string,
    @Query('page') page?: string,
  ) {
    return this.usersService.findAll({ search, tier, state, page: Math.max(1, Math.trunc(Number(page)) || 1) });
  }

  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Patch(':id/lock')
  setLocked(@CurrentUser() actor: JwtPayload, @Param('id') id: string, @Body() dto: SetLockedDto) {
    return this.usersService.setLocked(id, dto.isLocked, actor.sub);
  }
}
