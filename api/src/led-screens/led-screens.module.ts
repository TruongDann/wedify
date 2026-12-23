import { Module } from '@nestjs/common';
import { LedScreensController } from './led-screens.controller';
import { LedScreensService } from './led-screens.service';

@Module({
  controllers: [LedScreensController],
  providers: [LedScreensService],
})
export class LedScreensModule {}
