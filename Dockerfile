# Сайт Эко-мастерской: Next.js в режиме standalone.
# Сборка идёт в три стадии, в итоговый образ попадает только runtime.
# NEXT_PUBLIC_* нужно передать на этапе сборки: они вшиваются в JS.
#
# Сборка из корня:
#   docker build --build-arg NEXT_PUBLIC_API_URL=https://домен/api \
#     --build-arg NEXT_PUBLIC_SITE_URL=https://домен -t eco-web .

FROM node:22-alpine AS deps
WORKDIR /app
# sharp и бинарники Next на Alpine требуют совместимость с glibc.
RUN apk add --no-cache libc6-compat
COPY package.json package-lock.json* ./
RUN npm ci

FROM node:22-alpine AS builder
WORKDIR /app
RUN apk add --no-cache libc6-compat
COPY --from=deps /app/node_modules ./node_modules
COPY . .
ARG NEXT_PUBLIC_API_URL
ARG NEXT_PUBLIC_SITE_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
RUN apk add --no-cache libc6-compat
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME=0.0.0.0
RUN addgroup -S next && adduser -S next -G next
COPY --from=builder /app/public ./public
COPY --from=builder --chown=next:next /app/.next/standalone ./
COPY --from=builder --chown=next:next /app/.next/static ./.next/static
USER next
EXPOSE 3000
CMD ["node", "server.js"]
