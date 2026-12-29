# Каталог deploy

Здесь лежат конфиги и скрипты боевого запуска. Полная инструкция: [docs/DEPLOY.md](../docs/DEPLOY.md).

## Что выбрать

- Docker: `./deploy/deploy.sh`
- PM2 на сервере: `./deploy/pm2.sh`
- HTTPS: `./deploy/enable-ssl.sh эко-мастерская.рф` или с флагом `--host`
- Продление: `./deploy/renew-ssl.sh`

## Файлы

| Файл | Назначение |
|---|---|
| `deploy.sh` | собирает и поднимает Docker-стек |
| `pm2.sh` | собирает сайт и API, запускает их через PM2 |
| `enable-ssl.sh` | проверяет DNS, выпускает сертификат и включает HTTPS |
| `renew-ssl.sh` | продлевает сертификат |
| `nginx.conf` | nginx в Docker, HTTP |
| `nginx.ssl.conf` | шаблон HTTPS для Docker, домен подставляет скрипт |
| `nginx.host.conf` | nginx на сервере без Docker, HTTP |
| `nginx.host.ssl.conf` | шаблон HTTPS для сервера без Docker |
| `certbot/www` | сюда Let's Encrypt кладёт проверочные файлы |
| `letsencrypt/` | сертификаты Docker-варианта, в git не попадают |

Сгенерированные `*.generated.conf` в git не попадают: в них уже подставлен ваш домен.
