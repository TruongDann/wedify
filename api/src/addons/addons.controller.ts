import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { Public } from '../auth/decorators/public.decorator';
import type { JwtPayload } from '../auth/strategies/jwt.strategy';
import { AddonsService } from './addons.service';
import { CreateAddonCheckoutDto } from './dto/addons.dto';

@ApiTags('addons')
@Controller('addons')
export class AddonsController {
  constructor(private addonsService: AddonsService) {}

  /** Danh muc Add-on dang ban (cong khai, dung cho trang bang gia) */
  @Public()
  @Get()
  list() {
    return this.addonsService.list();
  }

  @ApiBearerAuth()
  @Post('checkout')
  checkout(@CurrentUser() user: JwtPayload, @Body() dto: CreateAddonCheckoutDto) {
    return this.addonsService.createCheckout(user.sub, dto.addonId, dto.ledScreenId);
  }

  @ApiBearerAuth()
  @Get('purchases/mine')
  mine(@CurrentUser() user: JwtPayload) {
    return this.addonsService.listMine(user.sub);
  }

  @ApiBearerAuth()
  @Get('purchases/:id')
  findOne(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.addonsService.findMine(user.sub, id);
  }

  @ApiBearerAuth()
  @Post('purchases/:id/cancel')
  cancel(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.addonsService.cancelMine(user.sub, id);
  }

  @ApiBearerAuth()
  @Post('purchases/:id/sandbox-confirm')
  sandboxConfirm(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.addonsService.sandboxConfirm(user.sub, id);
  }
}
