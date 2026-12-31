import { HttpException, HttpStatus, Injectable } from '@nestjs/common';

/** 429 kem so giay can cho; guard va AuthService cung nem loi nay */
export class TooManyRequestsException extends HttpException {
  constructor(readonly retryAfter: number) {
    const wait = retryAfter < 60 ? `${retryAfter} giây` : `${Math.ceil(retryAfter / 60)} phút`;
    super(`Bạn thao tác quá nhanh, vui lòng thử lại sau ${wait}`, HttpStatus.TOO_MANY_REQUESTS);
  }
}

const MAX_KEYS = 50_000;

/**
 * Dem so lan goi trong bo nho. API chay mot tien trinh nen khong can Redis;
 * chay nhieu tien trinh thi moi tien trinh dem rieng, can chuyen sang kho dung chung.
 */
@Injectable()
export class RateLimitService {
  private readonly windows = new Map<string, { count: number; resetAt: number }>();

  /** Nem 429 neu khoa nay da het luot, khong tinh them luot */
  assert(key: string, limit: number) {
    const entry = this.current(key);
    if (entry && entry.count >= limit) throw new TooManyRequestsException(this.waitSeconds(entry.resetAt));
  }

  /** Tinh mot luot */
  hit(key: string, windowSeconds: number) {
    const entry = this.current(key);
    if (entry) {
      entry.count += 1;
      return;
    }
    if (this.windows.size >= MAX_KEYS) this.prune();
    this.windows.set(key, { count: 1, resetAt: Date.now() + windowSeconds * 1000 });
  }

  consume(key: string, limit: number, windowSeconds: number) {
    this.assert(key, limit);
    this.hit(key, windowSeconds);
  }

  reset(key: string) {
    this.windows.delete(key);
  }

  private current(key: string) {
    const entry = this.windows.get(key);
    if (!entry) return null;
    if (entry.resetAt > Date.now()) return entry;
    this.windows.delete(key);
    return null;
  }

  private waitSeconds(resetAt: number) {
    return Math.max(1, Math.ceil((resetAt - Date.now()) / 1000));
  }

  private prune() {
    const now = Date.now();
    for (const [key, entry] of this.windows) if (entry.resetAt <= now) this.windows.delete(key);
    // Van day: bo cac khoa cu nhat (Map giu thu tu them vao) de bo nho khong phinh mai
    for (const key of this.windows.keys()) {
      if (this.windows.size < MAX_KEYS * 0.9) break;
      this.windows.delete(key);
    }
  }
}
