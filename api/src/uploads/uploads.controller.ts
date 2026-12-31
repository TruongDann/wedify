import { Controller, Get, Header, Headers, Param, Post, Res, StreamableFile, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import type { Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { RateLimit, SkipRateLimit } from '../common/security/rate-limit.guard';
import { HotlinkGuard } from './hotlink.guard';
import { MAX_AUDIO_BYTES, MAX_VIDEO_BYTES, RangeNotSatisfiableException, UploadedImage, UploadsService, VideoStream } from './uploads.service';

@ApiTags('uploads')
@Controller('uploads')
export class UploadsController {
  constructor(private uploadsService: UploadsService) {}

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @RateLimit(300, 600)
  @Post('images')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024, files: 1 } }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } } } })
  uploadImage(@UploadedFile() file?: UploadedImage) { return this.uploadsService.saveImage(file); }

  // Ảnh do khách hàng đã đăng nhập tải lên cho thiệp của mình (form nhập thông tin thiệp).
  @ApiBearerAuth()
  @RateLimit(300, 600)
  @Post('photos')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024, files: 1 } }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } } } })
  uploadPhoto(@UploadedFile() file?: UploadedImage) { return this.uploadsService.saveImage(file); }

  // Video nền thiệp (MP4/WEBM, tối đa 30MB) của khách hàng đã đăng nhập.
  @ApiBearerAuth()
  @RateLimit(30, 600)
  @Post('videos')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_VIDEO_BYTES, files: 1 } }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } } } })
  uploadVideo(@UploadedFile() file?: UploadedImage) { return this.uploadsService.saveVideo(file); }

  // Nhạc nền màn hình LED (MP3/M4A/OGG/WAV, tối đa 20MB) của khách hàng đã đăng nhập.
  @ApiBearerAuth()
  @RateLimit(30, 600)
  @Post('audios')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_AUDIO_BYTES, files: 1 } }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } } } })
  uploadAudio(@UploadedFile() file?: UploadedImage) { return this.uploadsService.saveAudio(file); }

  // Nhạc cho thư viện chung: quản trị viên thường tải nhiều bài một lượt.
  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @RateLimit(300, 600)
  @Post('library-audios')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_AUDIO_BYTES, files: 1 } }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } } } })
  uploadLibraryAudio(@UploadedFile() file?: UploadedImage) { return this.uploadsService.saveAudio(file); }

  @Public()
  @SkipRateLimit()
  @UseGuards(HotlinkGuard)
  @Get('videos/:filename')
  getVideo(
    @Param('filename') filename: string,
    @Headers('range') range: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile | undefined> {
    return this.streamRanged(() => this.uploadsService.openVideo(filename, range), res);
  }

  @Public()
  @SkipRateLimit()
  @UseGuards(HotlinkGuard)
  @Get('audios/:filename')
  getAudio(
    @Param('filename') filename: string,
    @Headers('range') range: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile | undefined> {
    return this.streamRanged(() => this.uploadsService.openAudio(filename, range), res);
  }

  /** Trả file theo đoạn (206 + Content-Range) cho video / nhạc */
  private async streamRanged(open: () => Promise<VideoStream>, res: Response): Promise<StreamableFile | undefined> {
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    try {
      const video = await open();
      if (video.range) {
        res.status(206);
        res.setHeader('Content-Range', `bytes ${video.range.start}-${video.range.end}/${video.size}`);
      }
      return video.file;
    } catch (error) {
      if (error instanceof RangeNotSatisfiableException) res.setHeader('Content-Range', `bytes */${error.size}`);
      throw error;
    }
  }

  @Public()
  @SkipRateLimit()
  @UseGuards(HotlinkGuard)
  @Get('images/:filename')
  @Header('Cache-Control', 'public, max-age=31536000, immutable')
  async getImage(@Param('filename') filename: string): Promise<StreamableFile> {
    return this.uploadsService.openImage(filename);
  }
}
