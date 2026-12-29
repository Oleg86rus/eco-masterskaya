#!/usr/bin/env bash
# Продление сертификата Let's Encrypt.
# Docker:  ./deploy/renew-ssl.sh
# Хост:    ./deploy/renew-ssl.sh --host
#
# Имеет смысл поставить в cron раз в сутки:
#   15 3 * * * cd /path/to/eco-masterskaya && ./deploy/renew-ssl.sh
set -euo pipefail
cd "$(dirname "$0")/.."

MODE="${1:-docker}"

if [ "$MODE" = "--host" ]; then
  sudo certbot renew --quiet
  sudo nginx -t
  sudo systemctl reload nginx
else
  docker compose -f docker-compose.prod.yml --profile ssl run --rm certbot renew --quiet
  if [ -f deploy/nginx.ssl.generated.conf ]; then
    docker compose -f docker-compose.prod.yml -f docker-compose.ssl.yml exec nginx nginx -s reload
  fi
fi

echo "Проверка продления завершена."
