#!/usr/bin/env bash
# Сборка и запуск прода через PM2 + nginx на самом сервере, без Docker для приложений.
# MongoDB должна быть уже доступна: локально или Atlas. Адрес — в server/.env
#
# Из корня проекта:
#   ./deploy/pm2.sh
#   SEED=1 ./deploy/pm2.sh    # только если база ещё пустая
#
# Перед первым запуском:
#   cp .env.production.example .env
#   cp server/.env.example server/.env
#   заполните оба файла. Для PM2 в server/.env укажите HOST=127.0.0.1
#
# Инструкция: docs/DEPLOY.md
set -euo pipefail
cd "$(dirname "$0")/.."

if [ ! -f .env ]; then
  echo "Нет .env — скопируйте .env.production.example и заполните NEXT_PUBLIC_*."
  exit 1
fi
if [ ! -f server/.env ]; then
  echo "Нет server/.env — скопируйте server/.env.example и заполните MONGODB_URI и JWT_SECRET."
  exit 1
fi
if ! command -v pm2 >/dev/null 2>&1; then
  echo "PM2 не найден. Установите: npm i -g pm2"
  exit 1
fi

# NEXT_PUBLIC_* нужны на этапе next build. Значения .env не выполняются как shell.
# shellcheck disable=SC1091
source "$(dirname "$0")/load-env.sh"
load_env_file .env
load_env_file server/.env

jwt_secret="${JWT_SECRET:-}"
if ! jwt_secret_problem "$jwt_secret"; then
  exit 1
fi
case "${MONGODB_URI:-}" in
  mongodb+srv://*)
    echo "mongodb+srv:// сейчас не включайте, пока драйвер не обновлён и строка не проверена."
    ;;
esac
case "${SITE_URL:-}" in
  http://*)
    echo "Предупреждение: SITE_URL пока HTTP. До HTTPS cookie и вход идут без шифрования."
    ;;
esac
if [ "${SEED:-0}" = "1" ]; then
  seed_password="${SEED_ADMIN_PASSWORD:-}"
  if [ -z "$seed_password" ] || [ "$seed_password" = "замените" ] || [ "${#seed_password}" -lt 12 ]; then
    echo "Для сида задайте SEED_ADMIN_PASSWORD не короче 12 символов."
    exit 1
  fi
fi

echo "→ Зависимости API"
npm ci --omit=dev --prefix server

echo "→ Зависимости и сборка сайта"
npm ci
npm run build

if [ "${SEED:-0}" = "1" ]; then
  echo "→ Сид каталога. Это обновит товары по slug, включая цены."
  npm run seed
else
  echo "→ Сид пропущен. Для первого заполнения базы: SEED=1 ./deploy/pm2.sh"
fi

echo "→ PM2"
pm2 startOrReload ecosystem.config.cjs --update-env
pm2 save

echo "Готово. Процессы:"
pm2 status
echo
echo "Дальше поставьте nginx: sudo cp deploy/nginx.host.conf /etc/nginx/sites-available/eco-masterskaya"
echo "Инструкция: docs/DEPLOY.md"
