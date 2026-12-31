import { Logger } from '@nestjs/common';
import type { ConfigService } from '@nestjs/config';

const MIN_SECRET_LENGTH = 32;
/** Gia tri mau trong .env.example: ai doc repo cung biet */
const SAMPLE_SECRETS = new Set(['change-me', 'change-me-too']);

/** Dung khoi dong o production khi khoa ky token de lo; canh bao cac thiet lap nen sua. */
export function checkSecurityConfig(config: ConfigService) {
  if (config.get('NODE_ENV') !== 'production') return;
  const logger = new Logger('Security');
  const access = config.getOrThrow<string>('JWT_ACCESS_SECRET');
  const refresh = config.getOrThrow<string>('JWT_REFRESH_SECRET');

  for (const [name, value] of [['JWT_ACCESS_SECRET', access], ['JWT_REFRESH_SECRET', refresh]]) {
    if (!value || SAMPLE_SECRETS.has(value)) {
      throw new Error(`${name} đang trống hoặc dùng giá trị mẫu. Tạo khoá mới: openssl rand -hex 32`);
    }
    if (value.length < MIN_SECRET_LENGTH) logger.warn(`${name} ngắn hơn ${MIN_SECRET_LENGTH} ký tự, nên đổi khoá dài hơn`);
  }
  if (access === refresh) logger.warn('JWT_ACCESS_SECRET và JWT_REFRESH_SECRET đang trùng nhau, nên đổi khác nhau');
  if (config.get('PAYMENT_SANDBOX') === 'true') {
    logger.warn('PAYMENT_SANDBOX đang bật: người dùng tự xác nhận được đơn của mình mà không cần trả tiền');
  }
}
