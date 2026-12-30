#!/usr/bin/env bash
# Сборка и запуск прода в Docker.
# Из корня проекта:
#   ./deploy/deploy.sh           # обновить контейнеры, базу не трогать
#   SEED=1 ./deploy/deploy.sh    # ещё и заполнить каталог (перезапишет цены и описания по slug)
#
# Если уже включён HTTPS, скрипт сам подхватит docker-compose.ssl.yml.
# Инструкция: docs/DEPLOY.md
set -euo pipefail
cd "$(dirname "$0")/.."

if [ ! -f .env ]; then
  echo "Нет .env — скопируйте .env.production.example и заполните."
  exit 1
fi

mongo_password="$(grep -E '^MONGO_INITDB_ROOT_PASSWORD=' .env | cut -d= -f2- || true)"
if [ -z "$mongo_password" ] || [ "$mongo_password" = "замените" ]; then
  echo "Задайте MONGO_INITDB_ROOT_PASSWORD в .env. Сгенерировать: openssl rand -hex 24"
  exit 1
fi

COMPOSE=(docker compose -f docker-compose.prod.yml)
if [ -f deploy/nginx.ssl.generated.conf ] && [ -f docker-compose.ssl.yml ]; then
  COMPOSE+=(-f docker-compose.ssl.yml)
  echo "→ HTTPS уже настроен, обновляю nginx и поднимаю сертификат"
  ./deploy/render-ssl-nginx.sh
fi

echo "→ Сборка и запуск"
"${COMPOSE[@]}" up -d --build

if [ "${SEED:-0}" = "1" ]; then
  echo "→ Сид каталога. Это обновит товары по slug, включая цены."
  "${COMPOSE[@]}" exec api node src/seed.js
else
  echo "→ Сид пропущен. Для первого заполнения базы: SEED=1 ./deploy/deploy.sh"
fi

echo "Готово."
"${COMPOSE[@]}" ps
