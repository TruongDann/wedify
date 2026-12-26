import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { UserRole, WithdrawalStatus } from '@prisma/client';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import type { JwtPayload } from '../auth/strategies/jwt.strategy';
import { BankAccountDto } from './dto/bank-account.dto';
import { RequestWithdrawalDto } from './dto/request-withdrawal.dto';
import { UpdateWithdrawalStatusDto } from './dto/update-withdrawal-status.dto';
import { WalletsService } from './wallets.service';

@ApiTags('wallet')
@ApiBearerAuth()
@Controller()
export class WalletsController {
  constructor(private walletsService: WalletsService) {}

  @Get('wallet/me')
  getMyWallet(@CurrentUser() user: JwtPayload) {
    return this.walletsService.getMyWallet(user.sub);
  }

  @Get('wallet/withdrawals')
  getMyWithdrawals(@CurrentUser() user: JwtPayload) {
    return this.walletsService.getMyWithdrawals(user.sub);
  }

  // Tai khoan ngan hang nhan tien (null khi chua luu)
  @Get('wallet/bank-account')
  getBankAccount(@CurrentUser() user: JwtPayload) {
    return this.walletsService.getBankAccount(user.sub);
  }

  @Put('wallet/bank-account')
  saveBankAccount(@CurrentUser() user: JwtPayload, @Body() dto: BankAccountDto) {
    return this.walletsService.saveBankAccount(user.sub, dto);
  }

  @Delete('wallet/bank-account')
  deleteBankAccount(@CurrentUser() user: JwtPayload) {
    return this.walletsService.deleteBankAccount(user.sub);
  }

  @Post('wallet/withdrawals')
  requestWithdrawal(
    @CurrentUser() user: JwtPayload,
    @Body() dto: RequestWithdrawalDto,
  ) {
    return this.walletsService.requestWithdrawal(user.sub, dto);
  }

  // Admin Panel (muc 3.15) - duyet/tu choi/danh dau da chi tra yeu cau rut tien.
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Get('admin/withdrawals')
  @ApiQuery({ name: 'status', enum: ['OPEN', ...Object.values(WithdrawalStatus)], required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'page', required: false })
  findAllWithdrawals(@Query('status') status?: string, @Query('search') search?: string, @Query('page') page?: string) {
    return this.walletsService.findAllWithdrawals({ status, search, page: Math.max(1, Math.trunc(Number(page)) || 1) });
  }

  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Patch('admin/withdrawals/:id')
  updateWithdrawalStatus(
    @Param('id') id: string,
    @Body() dto: UpdateWithdrawalStatusDto,
  ) {
    return this.walletsService.updateWithdrawalStatus(id, dto.status);
  }
}
