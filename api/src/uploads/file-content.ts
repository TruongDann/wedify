/** Kieu file that, doc tu nhung byte dau. Khong tin `mimetype` vi do nguoi gui tu khai. */
export type FileKind = 'image/jpeg' | 'image/png' | 'image/webp' | 'image/gif' | 'mp4' | 'webm' | 'mp3' | 'ogg' | 'wav' | 'aac';

export function detectKind(data: Buffer): FileKind | null {
  const ascii = (start: number, end: number) => data.toString('latin1', start, end);
  if (data.length < 12) return null;
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return 'image/jpeg';
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'image/png';
  if (/^GIF8[79]a$/.test(ascii(0, 6))) return 'image/gif';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'image/webp';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WAVE') return 'wav';
  if (ascii(4, 8) === 'ftyp') return 'mp4';
  if (data.readUInt32BE(0) === 0x1a45dfa3) return 'webm';
  if (ascii(0, 4) === 'OggS') return 'ogg';
  if (ascii(0, 3) === 'ID3') return 'mp3';
  // ADTS (aac) va MPEG audio (mp3) cung mo dau bang 11 bit 1; hai bit lop bang 00 la ADTS
  if (data[0] === 0xff && (data[1] & 0xe0) === 0xe0) return (data[1] & 0x06) === 0 ? 'aac' : 'mp3';
  return null;
}

const EXIF_HEADER = Buffer.from('Exif\0\0', 'latin1');

/** Chieu xoay (1-8) ghi trong khoi Exif; 1 neu khong co */
function readOrientation(exif: Buffer): number {
  const tiff = exif.subarray(EXIF_HEADER.length);
  if (tiff.length < 14) return 1;
  const little = tiff.toString('latin1', 0, 2) === 'II';
  const u16 = (at: number) => (little ? tiff.readUInt16LE(at) : tiff.readUInt16BE(at));
  const u32 = (at: number) => (little ? tiff.readUInt32LE(at) : tiff.readUInt32BE(at));
  const directory = u32(4);
  if (directory + 2 > tiff.length) return 1;
  const entries = u16(directory);
  for (let i = 0; i < entries; i += 1) {
    const at = directory + 2 + i * 12;
    if (at + 12 > tiff.length) break;
    if (u16(at) !== 0x0112) continue;
    const value = u16(at + 8);
    return value >= 1 && value <= 8 ? value : 1;
  }
  return 1;
}

/** Khoi Exif chi con chieu xoay, de anh chup doc khong bi nam ngang */
function orientationSegment(orientation: number): Buffer {
  const segment = Buffer.alloc(36);
  segment.writeUInt16BE(0xffe1, 0);
  segment.writeUInt16BE(34, 2);
  EXIF_HEADER.copy(segment, 4);
  segment.write('MM', 10, 'latin1');
  segment.writeUInt16BE(42, 12);
  segment.writeUInt32BE(8, 14);
  segment.writeUInt16BE(1, 18);
  segment.writeUInt16BE(0x0112, 20);
  segment.writeUInt16BE(3, 22);
  segment.writeUInt32BE(1, 24);
  segment.writeUInt16BE(orientation, 28);
  return segment;
}

/**
 * Bo thong tin rieng tu khoi anh JPEG: vi tri GPS, may anh, ngay chup (Exif, XMP, IPTC, ghi chu).
 * Diem anh va ho so mau giu nguyen. File la thuong thi tra lai nhu cu.
 */
export function stripJpegMetadata(data: Buffer): Buffer {
  const kept: Buffer[] = [data.subarray(0, 2)];
  let orientation = 1;
  let at = 2;
  while (at + 4 <= data.length) {
    if (data[at] !== 0xff) return data;
    const marker = data[at + 1];
    if (marker === 0xff) {
      at += 1;
      continue;
    }
    // Bat dau du lieu anh: phan con lai chep nguyen
    if (marker === 0xda) {
      if (orientation !== 1) kept.splice(1, 0, orientationSegment(orientation));
      return Buffer.concat([...kept, data.subarray(at)]);
    }
    const end = at + 2 + data.readUInt16BE(at + 2);
    if (end > data.length || end < at + 4) return data;
    const isExif = marker === 0xe1 && data.subarray(at + 4, at + 4 + EXIF_HEADER.length).equals(EXIF_HEADER);
    if (isExif) orientation = readOrientation(data.subarray(at + 4, end));
    // APP1 = Exif / XMP, APP13 = IPTC, COM = ghi chu
    if (marker !== 0xe1 && marker !== 0xed && marker !== 0xfe) kept.push(data.subarray(at, end));
    at = end;
  }
  return data;
}
