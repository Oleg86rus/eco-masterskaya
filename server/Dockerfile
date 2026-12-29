# API Эко-мастерской: Express + MongoDB.
# Сертификаты в certs/ нужны для запросов к MAX Bot API.
# Загрузки пишутся в /app/uploads — в проде этот каталог монтируется томом.

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=4000
ENV HOST=0.0.0.0
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev
COPY . .
# CA для MAX подключаем после копирования certs, иначе Node ругается уже на npm ci.
ENV NODE_EXTRA_CA_CERTS=/app/certs/russian_trusted_ca_bundle.pem
RUN mkdir -p uploads && chown -R node:node uploads
USER node
EXPOSE 4000
CMD ["node", "src/index.js"]
