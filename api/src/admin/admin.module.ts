import { Module } from '@nestjs/common';
import { AddonsModule } from '../addons/addons.module';
import { HeartsModule } from '../hearts/hearts.module';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module';
import { AdminCommerceController } from './admin-commerce.controller';
import { AdminCommerceService } from './admin-commerce.service';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';

@Module({
  imports: [SubscriptionsModule, AddonsModule, HeartsModule],
  controllers: [AdminController, AdminCommerceController],
  providers: [AdminService, AdminCommerceService],
})
export class AdminModule {}
