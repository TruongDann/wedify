import { Controller, Get, Header, Headers, Param, Post, Res, StreamableFile, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import type { Response } from 'express';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { RolesGuard } from '../auth/guards/roles.guard';
import { MAX_VIDEO_BYTES, RangeNotSatisfiableException, UploadedImage, UploadsService } from './uploads.service';

@ApiTags('uploads')
@Controller('uploads')
export class UploadsController {
  constructor(private uploadsService: UploadsService) {}

  @ApiBearerAuth()
  @UseGuards(RolesGuard)
  @Roles(UserRole.ADMIN)
  @Post('images')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024, files: 1 } }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } } } })
  uploadImage(@UploadedFile() file?: UploadedImage) { return this.uploadsService.saveImage(file); }

  // Ảnh do khách hàng đã đăng nhập tải lên cho thiệp của mình (form nhập thông tin thiệp).
  @ApiBearerAuth()
  @Post('photos')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024, files: 1 } }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } } } })
  uploadPhoto(@UploadedFile() file?: UploadedImage) { return this.uploadsService.saveImage(file); }

  // Video nền thiệp (MP4/WEBM, tối đa 30MB) của khách hàng đã đăng nhập.
  @ApiBearerAuth()
  @Post('videos')
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: MAX_VIDEO_BYTES, files: 1 } }))
  @ApiConsumes('multipart/form-data')
  @ApiBody({ schema: { type: 'object', properties: { file: { type: 'string', format: 'binary' } } } })
  uploadVideo(@UploadedFile() file?: UploadedImage) { return this.uploadsService.saveVideo(file); }

  @Public()
  @Get('videos/:filename')
  async getVideo(
    @Param('filename') filename: string,
    @Headers('range') range: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile | undefined> {
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
    try {
      const video = await this.uploadsService.openVideo(filename, range);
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
  @Get('images/:filename')
  @Header('Cache-Control', 'public, max-age=31536000, immutable')
  async getImage(@Param('filename') filename: string): Promise<StreamableFile> {
    return this.uploadsService.openImage(filename);
  }
}
