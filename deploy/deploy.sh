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

# shellcheck disable=SC1091
source "$(dirname "$0")/load-env.sh"

mongo_password="$(read_env_value .env MONGO_INITDB_ROOT_PASSWORD)"
if [ -z "$mongo_password" ] || [ "$mongo_password" = "замените" ]; then
  echo "Задайте MONGO_INITDB_ROOT_PASSWORD в .env. Сгенерировать: openssl rand -hex 24"
  exit 1
fi

jwt_secret="$(read_env_value .env JWT_SECRET)"
if ! jwt_secret_problem "$jwt_secret"; then
  exit 1
fi

mongo_uri="$(read_env_value .env MONGODB_URI)"
case "$mongo_uri" in
  mongodb+srv://*)
    echo "mongodb+srv:// в шаблонах не используется. Оставьте mongodb:// или сначала обновите драйвер и проверьте строку."
    ;;
esac

site_url="$(read_env_value .env SITE_URL)"
case "$site_url" in
  http://*)
    echo "Предупреждение: SITE_URL пока HTTP. До выпуска сертификата вход и cookie идут без шифрования. Затем выполните ./deploy/enable-ssl.sh"
    ;;
esac

if [ "${SEED:-0}" = "1" ]; then
  seed_password="$(read_env_value .env SEED_ADMIN_PASSWORD)"
  if [ -z "$seed_password" ] || [ "$seed_password" = "замените" ] || [ "${#seed_password}" -lt 12 ]; then
    echo "Для сида задайте SEED_ADMIN_PASSWORD не короче 12 символов."
    exit 1
  fi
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
