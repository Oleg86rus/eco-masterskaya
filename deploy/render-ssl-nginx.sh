#!/usr/bin/env bash
# Собрать nginx-конфиг HTTPS: сертификат остаётся на xn----...,
# редирект и HTML получают адрес эко-мастерская.рф.
#
#   ./deploy/render-ssl-nginx.sh
#   ./deploy/render-ssl-nginx.sh --host
set -euo pipefail
cd "$(dirname "$0")/.."

MODE="docker"
for arg in "$@"; do
  case "$arg" in
    --host) MODE="host" ;;
    --docker) MODE="docker" ;;
  esac
done

if [ -f .env ]; then
  set -a
  # shellcheck disable=SC1091
  source .env
  set +a
fi

DOMAIN_DISPLAY="${DOMAIN:-эко-мастерская.рф}"
DOMAIN_DISPLAY="${DOMAIN_DISPLAY#https://}"
DOMAIN_DISPLAY="${DOMAIN_DISPLAY#http://}"
DOMAIN_DISPLAY="${DOMAIN_DISPLAY%%/*}"

if ! command -v python3 >/dev/null 2>&1; then
  echo "Нужен python3, чтобы перевести домен в технический вид."
  exit 1
fi

DOMAIN="$(python3 -c 'import sys; print(sys.argv[1].strip().rstrip(".").encode("idna").decode("ascii"))' "$DOMAIN_DISPLAY")"
DOMAIN_DISPLAY="$(python3 -c 'import sys; print(sys.argv[1].strip().rstrip(".").encode("idna").decode("idna"))' "$DOMAIN")"

render() {
  local src="$1"
  local dest="$2"
  sed -e "s/__DOMAIN_IDN__/${DOMAIN_DISPLAY}/g" -e "s/__DOMAIN__/${DOMAIN}/g" "$src" > "$dest"
}

if [ "$MODE" = "host" ]; then
  render deploy/nginx.host.ssl.conf deploy/nginx.host.ssl.generated.conf
else
  render deploy/nginx.ssl.conf deploy/nginx.ssl.generated.conf
fi
