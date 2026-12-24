import type { Request } from 'express';
import { isIP } from 'net';

const firstHeader = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)?.trim() || null;

const plain = (ip: string) => ip.replace(/^::ffff:/, '');

/** Mang noi bo / chinh may nay: noi Cloudflare Tunnel hoac proxy goi toi */
const isPrivate = (ip: string) =>
  /^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|::1$|f[cd]|fe80:)/i.test(ip);

/**
 * IP that cua khach. Header do proxy dat chi duoc tin khi ket noi toi tu mang noi bo;
 * goi thang tu Internet thi header do nguoi goi tu dien, bo qua.
 */
export function clientIp(req: Request): string | null {
  const peer = plain(req.socket?.remoteAddress ?? '');
  if (!peer || isPrivate(peer)) {
    // X-Forwarded-For: phan tu cuoi do proxy gan nhat ghi, cac phan tu truoc khach co the tu them
    const forwarded = firstHeader(req.headers['x-forwarded-for'])?.split(',').pop()?.trim();
    const ip = plain(firstHeader(req.headers['cf-connecting-ip']) ?? forwarded ?? '');
    if (isIP(ip)) return ip;
  }
  return peer || null;
}
