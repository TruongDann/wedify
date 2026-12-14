import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiExcludeEndpoint, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import type { JwtPayload } from '../auth/strategies/jwt.strategy';
import { CreateCheckoutDto, SubscriptionWebhookDto } from './dto/subscriptions.dto';
import { SubscriptionsService } from './subscriptions.service';

@ApiTags('subscriptions')
@Controller()
export class SubscriptionsController {
  constructor(private subscriptionsService: SubscriptionsService) {}

  @ApiBearerAuth()
  @Get('subscriptions/mine')
  mine(@CurrentUser() user: JwtPayload) {
    return this.subscriptionsService.listMine(user.sub);
  }

  @ApiBearerAuth()
  @Post('subscriptions/checkout')
  checkout(@CurrentUser() user: JwtPayload, @Body() dto: CreateCheckoutDto) {
    return this.subscriptionsService.createCheckout(user.sub, dto.tier);
  }

  @ApiBearerAuth()
  @Get('subscriptions/:id')
  findOne(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.subscriptionsService.findMine(user.sub, id);
  }

  @ApiBearerAuth()
  @Post('subscriptions/:id/cancel')
  cancel(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.subscriptionsService.cancelMine(user.sub, id);
  }

  @ApiBearerAuth()
  @Post('subscriptions/:id/sandbox-confirm')
  sandboxConfirm(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.subscriptionsService.sandboxConfirm(user.sub, id);
  }

  @Public()
  @ApiExcludeEndpoint()
  @Post('webhooks/payments/subscription')
  webhook(@Body() dto: SubscriptionWebhookDto) {
    return this.subscriptionsService.handleWebhook(dto);
  }
}
