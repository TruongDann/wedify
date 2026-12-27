import { BadRequestException, HttpException, HttpStatus, Injectable, NotFoundException, StreamableFile } from '@nestjs/common';

/** 416: đoạn xin nằm ngoài file; kèm tổng dung lượng để trình duyệt xin lại cho đúng. */
export class RangeNotSatisfiableException extends HttpException {
  constructor(readonly size: number) {
    super('Đoạn video không hợp lệ', HttpStatus.REQUESTED_RANGE_NOT_SATISFIABLE);
  }
}
import { ConfigService } from '@nestjs/config';
import { createReadStream } from 'fs';
import { mkdir, stat, writeFile } from 'fs/promises';
import { resolve } from 'path';
import { randomUUID } from 'crypto';
import { detectKind, stripJpegMetadata, type FileKind } from './file-content';

export interface UploadedImage {
  originalname: string;
  mimetype: string;
  size: number;
  buffer: Buffer;
}

const EXTENSIONS: Record<string, string> = {
  'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/gif': '.gif',
};

/** Video nền thiệp: chỉ mp4 / webm (phát được trên mọi trình duyệt điện thoại). */
const VIDEO_EXTENSIONS: Record<string, string> = { 'video/mp4': '.mp4', 'video/webm': '.webm' };
export const MAX_VIDEO_BYTES = 30 * 1024 * 1024;

/** Nhạc nền (màn hình LED): mp3 / m4a / ogg / wav */
const AUDIO_EXTENSIONS: Record<string, string> = {
  'audio/mpeg': '.mp3', 'audio/mp3': '.mp3', 'audio/mp4': '.m4a', 'audio/x-m4a': '.m4a', 'audio/aac': '.m4a',
  'audio/ogg': '.ogg', 'audio/wav': '.wav', 'audio/x-wav': '.wav', 'audio/wave': '.wav',
};
const AUDIO_TYPES: Record<string, string> = { mp3: 'audio/mpeg', m4a: 'audio/mp4', ogg: 'audio/ogg', wav: 'audio/wav' };
export const MAX_AUDIO_BYTES = 20 * 1024 * 1024;

/** Noi dung that phai khop kieu da khai: phan mo rong → kieu doc duoc tu file */
const CONTENT_KINDS: Record<string, FileKind[]> = {
  '.mp4': ['mp4'], '.webm': ['webm'], '.mp3': ['mp3'], '.m4a': ['mp4', 'aac'], '.ogg': ['ogg'], '.wav': ['wav'],
};

export interface VideoStream {
  file: StreamableFile;
  size: number;
  /** Có khi trình duyệt xin một đoạn (Range) — Safari bắt buộc phải có để phát video */
  range?: { start: number; end: number };
}

@Injectable()
export class UploadsService {
  private readonly imageDir: string;
  private readonly videoDir: string;
  private readonly audioDir: string;
  constructor(private config: ConfigService) {
    const root = config.get('STORAGE_ROOT', resolve(process.cwd(), 'storage'));
    this.imageDir = resolve(root, 'images');
    this.videoDir = resolve(root, 'videos');
    this.audioDir = resolve(root, 'audios');
  }

  private publicUrl(path: string) {
    const baseUrl = this.config.get('PUBLIC_API_URL', 'http://localhost:4000/api/v1').replace(/\/$/, '');
    return `${baseUrl}/uploads/${path}`;
  }

  private assertContent(file: UploadedImage, extension: string, message: string) {
    const kind = detectKind(file.buffer);
    if (!kind || !CONTENT_KINDS[extension].includes(kind)) throw new BadRequestException(message);
  }

  async saveVideo(file?: UploadedImage) {
    if (!file) throw new BadRequestException('Vui lòng chọn file video');
    const extension = VIDEO_EXTENSIONS[file.mimetype];
    if (!extension) throw new BadRequestException('Chỉ hỗ trợ video MP4 hoặc WEBM');
    if (file.size > MAX_VIDEO_BYTES) throw new BadRequestException('Video không được vượt quá 30MB');
    this.assertContent(file, extension, 'File này không phải video MP4 hoặc WEBM');
    await mkdir(this.videoDir, { recursive: true });
    const filename = `${randomUUID()}${extension}`;
    await writeFile(resolve(this.videoDir, filename), file.buffer, { flag: 'wx' });
    return { filename, url: this.publicUrl(`videos/${filename}`), size: file.size, mimeType: file.mimetype };
  }

  async saveAudio(file?: UploadedImage) {
    if (!file) throw new BadRequestException('Vui lòng chọn file nhạc');
    const extension = AUDIO_EXTENSIONS[file.mimetype];
    if (!extension) throw new BadRequestException('Chỉ hỗ trợ nhạc MP3, M4A, OGG hoặc WAV');
    if (file.size > MAX_AUDIO_BYTES) throw new BadRequestException('File nhạc không được vượt quá 20MB');
    this.assertContent(file, extension, 'File này không phải nhạc MP3, M4A, OGG hoặc WAV');
    await mkdir(this.audioDir, { recursive: true });
    const filename = `${randomUUID()}${extension}`;
    await writeFile(resolve(this.audioDir, filename), file.buffer, { flag: 'wx' });
    return { filename, url: this.publicUrl(`audios/${filename}`), size: file.size, mimeType: file.mimetype };
  }

  audioUrl(filename: string) {
    return this.publicUrl(`audios/${filename}`);
  }

  async hasAudio(filename: string) {
    try { return (await stat(resolve(this.audioDir, filename))).isFile(); } catch { return false; }
  }

  /** Mở video, cắt theo header Range nếu có (`bytes=start-end`, `bytes=start-`, `bytes=-suffix`). */
  async openVideo(filename: string, rangeHeader?: string): Promise<VideoStream> {
    if (!/^[a-f0-9-]+\.(mp4|webm)$/.test(filename)) throw new NotFoundException('Không tìm thấy video');
    return this.openRanged(resolve(this.videoDir, filename), filename.endsWith('.webm') ? 'video/webm' : 'video/mp4', rangeHeader, 'Không tìm thấy video');
  }

  /** Nhạc nền: phát theo đoạn như video để tua và chuyển bài nhanh */
  async openAudio(filename: string, rangeHeader?: string): Promise<VideoStream> {
    const extension = filename.match(/^[a-f0-9-]+\.(mp3|m4a|ogg|wav)$/)?.[1];
    if (!extension) throw new NotFoundException('Không tìm thấy file nhạc');
    return this.openRanged(resolve(this.audioDir, filename), AUDIO_TYPES[extension], rangeHeader, 'Không tìm thấy file nhạc');
  }

  private async openRanged(path: string, type: string, rangeHeader: string | undefined, notFound: string): Promise<VideoStream> {
    let size: number;
    try { size = (await stat(path)).size; } catch { throw new NotFoundException(notFound); }

    const match = rangeHeader?.match(/^bytes=(\d*)-(\d*)$/);
    if (!match || (!match[1] && !match[2])) {
      return { file: new StreamableFile(createReadStream(path), { type, length: size, disposition: 'inline' }), size };
    }
    let start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
    let end = match[1] && match[2] ? Number(match[2]) : size - 1;
    end = Math.min(end, size - 1);
    if (start > end || start >= size) {
      throw new RangeNotSatisfiableException(size);
    }
    start = Math.max(0, start);
    return {
      file: new StreamableFile(createReadStream(path, { start, end }), { type, length: end - start + 1, disposition: 'inline' }),
      size,
      range: { start, end },
    };
  }

  async saveImage(file?: UploadedImage) {
    if (!file) throw new BadRequestException('Vui lòng chọn file hình ảnh');
    // Trinh duyet khai kieu theo ten file nen anh doi duoi van hay gap: luu theo kieu that
    const kind = detectKind(file.buffer);
    const extension = kind ? EXTENSIONS[kind] : undefined;
    if (!kind || !extension) throw new BadRequestException('Chỉ hỗ trợ JPG, PNG, WEBP hoặc GIF');
    if (file.size > 10 * 1024 * 1024) throw new BadRequestException('Hình ảnh không được vượt quá 10MB');
    await mkdir(this.imageDir, { recursive: true });
    const filename = `${randomUUID()}${extension}`;
    // Anh chup bang dien thoai thuong kem vi tri nha khach, ma link anh thi cong khai
    const data = kind === 'image/jpeg' ? stripJpegMetadata(file.buffer) : file.buffer;
    await writeFile(resolve(this.imageDir, filename), data, { flag: 'wx' });
    return { filename, url: this.publicUrl(`images/${filename}`), size: data.length, mimeType: kind };
  }

  async openImage(filename: string) {
    if (!/^[a-f0-9-]+\.(jpg|png|webp|gif)$/.test(filename)) throw new NotFoundException('Không tìm thấy hình ảnh');
    const path = resolve(this.imageDir, filename);
    try { await stat(path); } catch { throw new NotFoundException('Không tìm thấy hình ảnh'); }
    const extension = filename.split('.').pop();
    const contentType = extension === 'jpg' ? 'image/jpeg' : `image/${extension}`;
    return new StreamableFile(createReadStream(path), { type: contentType, disposition: 'inline' });
  }
}
