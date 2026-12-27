import { Module } from '@nestjs/common';
import { UploadsModule } from '../uploads/uploads.module';
import { AdminMusicController, MusicController } from './music.controller';
import { MusicService } from './music.service';

@Module({
  imports: [UploadsModule],
  controllers: [MusicController, AdminMusicController],
  providers: [MusicService],
})
export class MusicModule {}
