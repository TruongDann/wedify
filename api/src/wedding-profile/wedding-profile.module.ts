import { Module } from '@nestjs/common';
import { WeddingProfileController } from './wedding-profile.controller';
import { WeddingProfileService } from './wedding-profile.service';

@Module({
  controllers: [WeddingProfileController],
  providers: [WeddingProfileService],
})
export class WeddingProfileModule {}
