#!/usr/bin/env bash
# Выпуск сертификата Let's Encrypt и включение HTTPS.
#
# Docker:
#   ./deploy/enable-ssl.sh
#   ./deploy/enable-ssl.sh эко-мастерская.рф
# PM2 и nginx на хосте:
#   ./deploy/enable-ssl.sh эко-мастерская.рф --host
#
# Нужны:
#   1. домен зарегистрирован
#   2. A-запись домена смотрит на этот сервер
#   3. сайт уже открывается по HTTP на порту 80
#   4. порты 80 и 443 открыты снаружи
#
# Скрипт не умеет выпустить сертификат на localhost или на голый IP.
# После HTTPS поменяйте в .env адреса на https:// и пересоберите сайт.
set -euo pipefail
cd "$(dirname "$0")/.."

if [ -f .env ]; then
  # shellcheck disable=SC1091
  source "$(dirname "$0")/load-env.sh"
  load_env_file .env
fi

MODE="docker"
DOMAIN="${DOMAIN:-}"
for arg in "$@"; do
  case "$arg" in
    --host) MODE="--host" ;;
    --docker) MODE="docker" ;;
    -*)
      echo "Неизвестный флаг: $arg"
      echo "Использование: ./deploy/enable-ssl.sh [эко-мастерская.рф] [--host]"
      exit 1
      ;;
    *) DOMAIN="$arg" ;;
  esac
done
EMAIL="${SSL_EMAIL:-o.pototskiy@yandex.ru}"

if [ -z "$DOMAIN" ]; then
  echo "Использование: ./deploy/enable-ssl.sh эко-мастерская.рф [--host]"
  echo "Либо пропишите DOMAIN= в .env"
  exit 1
fi

# Браузер и Let's Encrypt работают с техническим именем: эко-мастерская.рф → xn----...xn--p1ai
if ! command -v python3 >/dev/null 2>&1; then
  echo "Нужен python3, чтобы перевести домен в технический вид."
  exit 1
fi
DOMAIN_DISPLAY="$DOMAIN"
DOMAIN="$(python3 -c 'import sys; print(sys.argv[1].strip().rstrip(".").encode("idna").decode("ascii"))' "$DOMAIN")"

if [ "$DOMAIN" = "localhost" ] || [[ "$DOMAIN" =~ ^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  echo "Let's Encrypt не выпускает сертификат на $DOMAIN_DISPLAY. Нужен настоящий домен."
  exit 1
fi

resolve_a() {
  local name="$1"
  if command -v dig >/dev/null 2>&1; then
    dig +short A "$name" | grep -E '^[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+$' | head -1
  elif command -v getent >/dev/null 2>&1; then
    getent ahostsv4 "$name" | awk '{print $1; exit}'
  else
    python3 - "$name" <<'PY'
import socket, sys
try:
    print(socket.getaddrinfo(sys.argv[1], 80, socket.AF_INET)[0][4][0])
except Exception:
    pass
PY
  fi
}

DOMAIN_IP="$(resolve_a "$DOMAIN" || true)"
if [ -z "$DOMAIN_IP" ]; then
  echo "Домен $DOMAIN_DISPLAY не резолвится. Зарегистрируйте его и создайте A-запись на IP этого сервера."
  exit 1
fi
echo "→ $DOMAIN_DISPLAY указывает на $DOMAIN_IP"

WWW_ARGS=()
WWW_IP="$(resolve_a "www.$DOMAIN" || true)"
if [ -n "$WWW_IP" ]; then
  WWW_ARGS=(-d "www.$DOMAIN")
  echo "→ www.$DOMAIN_DISPLAY тоже указывает на $WWW_IP, включу его в сертификат"
else
  echo "→ www.$DOMAIN_DISPLAY не найден, сертификат будет только на $DOMAIN_DISPLAY"
fi

mkdir -p deploy/certbot/www deploy/letsencrypt

if [ "$MODE" = "--host" ]; then
  if ! command -v certbot >/dev/null 2>&1; then
    echo "certbot не найден. На Ubuntu: sudo apt install certbot"
    exit 1
  fi
  sudo mkdir -p /var/www/certbot
  echo "→ Выпуск сертификата для $DOMAIN_DISPLAY"
  sudo certbot certonly --webroot -w /var/www/certbot \
    -d "$DOMAIN" "${WWW_ARGS[@]}" \
    --email "$EMAIL" --agree-tos --non-interactive --keep-until-expiring
  ./deploy/render-ssl-nginx.sh --host
  if [ -z "$WWW_IP" ]; then
    sed -i.bak "s/ www\\.${DOMAIN}//g" deploy/nginx.host.ssl.generated.conf
    sed -i.bak "s/ www\\.${DOMAIN_DISPLAY}//g" deploy/nginx.host.ssl.generated.conf
    rm -f deploy/nginx.host.ssl.generated.conf.bak
  fi
  echo "→ Ставлю nginx-конфиг хоста"
  sudo cp deploy/nginx.host.ssl.generated.conf /etc/nginx/sites-available/eco-masterskaya
  sudo ln -sf /etc/nginx/sites-available/eco-masterskaya /etc/nginx/sites-enabled/eco-masterskaya
  sudo nginx -t
  sudo systemctl reload nginx
else
  if ! command -v docker >/dev/null 2>&1; then
    echo "Docker не найден."
    exit 1
  fi
  if [ ! -f .env ]; then
    echo "Нет .env — сначала ./deploy/deploy.sh"
    exit 1
  fi
  echo "→ Проверяю, что HTTP-стек уже запущен"
  docker compose -f docker-compose.prod.yml up -d nginx
  echo "→ Выпуск сертификата для $DOMAIN_DISPLAY"
  docker compose -f docker-compose.prod.yml --profile ssl run --rm certbot certonly \
    --webroot -w /var/www/certbot \
    -d "$DOMAIN" "${WWW_ARGS[@]}" \
    --email "$EMAIL" --agree-tos --non-interactive --keep-until-expiring
  ./deploy/render-ssl-nginx.sh
  if [ -z "$WWW_IP" ]; then
    sed -i.bak "s/ www\\.${DOMAIN}//g" deploy/nginx.ssl.generated.conf
    sed -i.bak "s/ www\\.${DOMAIN_DISPLAY}//g" deploy/nginx.ssl.generated.conf
    rm -f deploy/nginx.ssl.generated.conf.bak
  fi
  echo "→ Переключаю Docker nginx на HTTPS"
  docker compose -f docker-compose.prod.yml -f docker-compose.ssl.yml up -d nginx
fi

echo "HTTPS включён для $DOMAIN_DISPLAY"
echo "Обновите в .env все адреса на https://$DOMAIN_DISPLAY и пересоберите сайт: NEXT_PUBLIC_* вшиваются при сборке."
echo "Продление: ./deploy/renew-ssl.sh"
