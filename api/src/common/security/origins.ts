import type { ConfigService } from '@nestjs/config';

/** Dia chi cac trang web duoc goi API (CORS_ORIGIN, ADMIN_CORS_ORIGIN) */
export const allowedOrigins = (config: ConfigService): string[] =>
  [
    ...config.get<string>('CORS_ORIGIN', 'http://localhost:3000').split(','),
    ...config.get<string>('ADMIN_CORS_ORIGIN', 'http://localhost:3001').split(','),
  ].map((origin) => origin.trim()).filter(Boolean);
