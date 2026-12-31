import { Body, Controller, Get, HttpCode, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiQuery, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { AddonsService } from '../addons/addons.service';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
import { AdminCommerceService } from './admin-commerce.service';
import {
  CreateAddonDto,
  MatchTransactionDto,
  ResolveTransactionDto,
  UpdateAddonDto,
  UpdateGiftItemDto,
} from './dto/admin-commerce.dto';

const toPage = (value?: string) => Math.max(1, Math.trunc(Number(value)) || 1);

@ApiTags('admin')
@ApiBearerAuth()
@UseGuards(RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin')
export class AdminCommerceController {
  constructor(
    private commerce: AdminCommerceService,
    private subscriptionsService: SubscriptionsService,
    private addonsService: AddonsService,
  ) {}

  // Đơn hàng: ba loại đơn dùng chung mã chuyển khoản và cách xác nhận

  @Get('subscriptions')
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'page', required: false })
  subscriptions(@Query('status') status?: string, @Query('search') search?: string, @Query('page') page?: string) {
    return this.commerce.subscriptions({ status, search, page: toPage(page) });
  }

  @HttpCode(200)
  @Post('subscriptions/:id/confirm')
  confirmSubscription(@Param('id') id: string) {
    return this.commerce.confirmOrder('SUBSCRIPTION', id);
  }

  @HttpCode(200)
  @Post('subscriptions/:id/refund')
  refundSubscription(@Param('id') id: string) {
    return this.subscriptionsService.refundByAdmin(id);
  }

  @Get('addon-purchases')
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'page', required: false })
  addonPurchases(@Query('status') status?: string, @Query('search') search?: string, @Query('page') page?: string) {
    return this.commerce.addonPurchases({ status, search, page: toPage(page) });
  }

  @HttpCode(200)
  @Post('addon-purchases/:id/confirm')
  confirmAddon(@Param('id') id: string) {
    return this.commerce.confirmOrder('ADDON', id);
  }

  @HttpCode(200)
  @Post('addon-purchases/:id/refund')
  refundAddon(@Param('id') id: string) {
    return this.addonsService.refundByAdmin(id);
  }

  @Get('heart-topups')
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'page', required: false })
  heartTopups(@Query('status') status?: string, @Query('search') search?: string, @Query('page') page?: string) {
    return this.commerce.heartTopups({ status, search, page: toPage(page) });
  }

  @HttpCode(200)
  @Post('heart-topups/:id/confirm')
  confirmTopup(@Param('id') id: string) {
    return this.commerce.confirmOrder('HEART_TOPUP', id);
  }

  // Đối soát chuyển khoản

  @Get('bank-transactions')
  @ApiQuery({ name: 'view', required: false, enum: ['pending', 'matched', 'resolved'] })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'page', required: false })
  transactions(@Query('view') view?: string, @Query('search') search?: string, @Query('page') page?: string) {
    return this.commerce.transactions({ view, search, page: toPage(page) });
  }

  @HttpCode(200)
  @Post('bank-transactions/:id/match')
  matchTransaction(@Param('id') id: string, @Body() dto: MatchTransactionDto) {
    return this.commerce.matchTransaction(id, dto.paymentCode);
  }

  @HttpCode(200)
  @Post('bank-transactions/:id/resolve')
  resolveTransaction(@Param('id') id: string, @Body() dto: ResolveTransactionDto) {
    return this.commerce.resolveTransaction(id, dto.note);
  }

  // Danh mục bán

  @Get('addons')
  addons() {
    return this.commerce.addons();
  }

  @Post('addons')
  createAddon(@Body() dto: CreateAddonDto) {
    return this.commerce.createAddon(dto);
  }

  @Patch('addons/:id')
  updateAddon(@Param('id') id: string, @Body() dto: UpdateAddonDto) {
    return this.commerce.updateAddon(id, dto);
  }

  @Get('gift-items')
  giftItems() {
    return this.commerce.giftItems();
  }

  @Patch('gift-items/:id')
  updateGiftItem(@Param('id') id: string, @Body() dto: UpdateGiftItemDto) {
    return this.commerce.updateGiftItem(id, dto);
  }
}
