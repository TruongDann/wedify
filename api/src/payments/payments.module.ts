import { Module } from '@nestjs/common';
import { AddonsModule } from '../addons/addons.module';
import { HeartsModule } from '../hearts/hearts.module';
import { SubscriptionsModule } from '../subscriptions/subscriptions.module';
import { SepayController } from './sepay.controller';
import { SepayService } from './sepay.service';

@Module({
  imports: [SubscriptionsModule, HeartsModule, AddonsModule],
  controllers: [SepayController],
  providers: [SepayService],
})
export class PaymentsModule {}
