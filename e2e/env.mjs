/** Địa chỉ của môi trường test. Tách hẳn khỏi `npm run dev` (3000/4000) và DB dev. */
export const WEB_PORT = 3100;
export const API_PORT = 4100;
export const WEB_URL = `http://localhost:${WEB_PORT}`;
/** Quản trị viên chỉ có trong DB test (api/prisma/seed.ts tạo từ SEED_ADMIN_*) */
export const ADMIN = { email: "admin@e2e.test", password: "e2e-admin-password" };
export const API_URL = `http://localhost:${API_PORT}/api/v1`;
