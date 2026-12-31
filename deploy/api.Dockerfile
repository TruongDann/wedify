# NestJS + Prisma API. Build context: api/.
FROM node:22-alpine
RUN apk add --no-cache openssl
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npx prisma generate && npm run build && mkdir -p /data/storage && chown -R node:node /data /app
ENV NODE_ENV=production PORT=4000 STORAGE_ROOT=/data/storage
USER node
EXPOSE 4000
# Apply pending migrations, seed base data only if the DB is empty, then start.
CMD ["sh", "-c", "npx prisma migrate deploy && npx tsx prisma/ensure-db.ts && node dist/src/main.js"]
