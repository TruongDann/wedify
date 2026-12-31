# Next.js frontend, standalone output. Build context: repo root.
# glibc base: Turbopack panics on Alpine/musl during `next build`.
FROM node:22-slim AS build
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1 NEXT_OUTPUT=standalone
COPY package.json package-lock.json ./
RUN npm ci --ignore-scripts
COPY . .
# NEXT_PUBLIC_* are inlined into the client bundle at build time.
ARG NEXT_PUBLIC_API_URL
# Public address of this site (canonical, sitemap); empty = https://wedify.vn
ARG NEXT_PUBLIC_SITE_URL=
ARG NEXT_PUBLIC_REQUIRE_PREMIUM=false
ARG NEXT_PUBLIC_BLOG_ENABLED=false
ARG NEXT_PUBLIC_GOOGLE_CLIENT_ID=
ARG NEXT_PUBLIC_FACEBOOK_APP_ID=
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL \
    NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL \
    NEXT_PUBLIC_REQUIRE_PREMIUM=$NEXT_PUBLIC_REQUIRE_PREMIUM \
    NEXT_PUBLIC_BLOG_ENABLED=$NEXT_PUBLIC_BLOG_ENABLED \
    NEXT_PUBLIC_GOOGLE_CLIENT_ID=$NEXT_PUBLIC_GOOGLE_CLIENT_ID \
    NEXT_PUBLIC_FACEBOOK_APP_ID=$NEXT_PUBLIC_FACEBOOK_APP_ID
# Turbopack panics ("Dependency tracking is disabled") in Linux containers; webpack builds reliably.
RUN npx next build --webpack

FROM node:22-slim
WORKDIR /app
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 PORT=3000 HOSTNAME=0.0.0.0
COPY --from=build --chown=node:node /app/.next/standalone ./
COPY --from=build --chown=node:node /app/.next/static ./.next/static
COPY --from=build --chown=node:node /app/public ./public
USER node
EXPOSE 3000
CMD ["node", "server.js"]
