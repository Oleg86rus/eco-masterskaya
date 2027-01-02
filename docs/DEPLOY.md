# Деплой Эко-мастерской

Сайт, API и база работают вместе. Снаружи их закрывает nginx: один домен, HTTPS, загрузка фото до 12 МБ.

| Часть | Что это | Куда слушает |
|---|---|---|
| сайт | Next.js | `3000`, только внутри сервера |
| API | Express | `4000`, только внутри сервера |
| база | MongoDB | `27017`, только внутри сервера |
| nginx | вход с интернета | `80` и после сертификата `443` |

Запросы:

- `/` — страницы сайта
- `/api/` — каталог, вход, заказы, админка
- `/uploads/` — фото из админки

Есть два способа запуска. Выберите один.

| Способ | Когда брать | Команда |
|---|---|---|
| Docker | обычный VPS, всё в контейнерах | `./deploy/deploy.sh` |
| PM2 + nginx | Node и MongoDB уже стоят на сервере | `./deploy/pm2.sh` |

Локальная разработка на своём компьютере остаётся прежней: `npm run dev:all`. Docker и PM2 ниже — для боевого сервера.

---

## Карта файлов

| Файл | Зачем |
|---|---|
| `docs/DEPLOY.md` | эта инструкция |
| `deploy/README.md` | короткий указатель по каталогу `deploy/` |
| `.env.production.example` | шаблон переменных прода |
| `Dockerfile` | образ сайта |
| `server/Dockerfile` | образ API |
| `docker-compose.prod.yml` | MongoDB, API, сайт, nginx по HTTP |
| `docker-compose.ssl.yml` | тот же стек, nginx уже с HTTPS |
| `deploy/nginx.conf` | nginx внутри Docker, HTTP |
| `deploy/nginx.ssl.conf` | шаблон HTTPS для Docker |
| `deploy/nginx.host.conf` | nginx на самом сервере, HTTP |
| `deploy/nginx.host.ssl.conf` | шаблон HTTPS для сервера без Docker |
| `ecosystem.config.cjs` | процессы PM2: `eco-api` и `eco-web` |
| `deploy/deploy.sh` | сборка и запуск Docker |
| `deploy/pm2.sh` | сборка и запуск PM2 |
| `deploy/enable-ssl.sh` | сертификат Let's Encrypt и HTTPS |
| `deploy/renew-ssl.sh` | продление сертификата |
| `next.config.ts` | `output: "standalone"` для образа сайта |

Секреты лежат только в `.env` и `server/.env`. В git они не попадают.

---

## Что нужно на сервере

- Ubuntu 22.04 или новее
- 2 ГБ RAM лучше, чем 1 ГБ: сборка Next.js прожорливая
- домен уже указывает на IP сервера
- открыты порты 80 и 443

Docker-вариант:

```bash
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER
# перелогиньтесь
docker compose version
```

PM2-вариант:

```bash
# Node.js 20 или новее, MongoDB, nginx, PM2
sudo apt update
sudo apt install -y nginx
npm i -g pm2
```

Для HTTPS в варианте PM2 нужен certbot на сервере:

```bash
sudo apt install -y certbot
```

В Docker certbot ставится отдельно не нужно: скрипт `./deploy/enable-ssl.sh` запускает его контейнером.

---

## Переменные

Скопируйте шаблон:

```bash
cp .env.production.example .env
```

Для PM2 ещё:

```bash
cp server/.env.example server/.env
```

| Переменная | Пример | Зачем |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://эко-мастерская.рф` | адрес сайта, SEO |
| `NEXT_PUBLIC_API_URL` | `https://эко-мастерская.рф/api` | откуда браузер берёт каталог |
| `CLIENT_URL` | `https://эко-мастерская.рф` | CORS на API |
| `PUBLIC_URL` | `https://эко-мастерская.рф` | ссылки на загруженные фото |
| `MONGO_INITDB_ROOT_USERNAME` | `eco` | пользователь MongoDB |
| `MONGO_INITDB_ROOT_PASSWORD` | случайная строка | пароль MongoDB, `openssl rand -hex 24` |
| `MONGODB_URI` | `mongodb://eco:пароль@mongo:27017/eco_masterskaya?authSource=admin` | база. В Docker хост называется `mongo` |
| `JWT_SECRET` | случайная строка не короче 32 символов, `openssl rand -hex 32` | подпись входа |
| `SEED_ADMIN_EMAIL` | ваш email | админ при первом сиде |
| `SEED_ADMIN_PASSWORD` | свой пароль | пароль админа при первом сиде |
| `SMTP_*` | почтовый ящик | письма восстановления пароля |
| `TELEGRAM_*`, `MAX_*` | токены ботов | уведомления о заявках |

`NEXT_PUBLIC_*` вшиваются в сборку сайта. Сменили домен или включили HTTPS — пересоберите сайт.

Секрет:

```bash
openssl rand -hex 32
```

Пока сертификата нет, можно временно поставить `http://IP-сервера`. После HTTPS верните `https://домен` и пересоберите.

Для PM2 в `server/.env` укажите:

```env
HOST=127.0.0.1
TRUST_PROXY=1
PORT=4000
MONGODB_URI=mongodb://eco:пароль@127.0.0.1:27017/eco_masterskaya?authSource=admin
CLIENT_URL=https://эко-мастерская.рф
PUBLIC_URL=https://эко-мастерская.рф
```

`HOST=127.0.0.1` нужен, чтобы API не был доступен снаружи в обход nginx.

---

## Вариант 1. Docker

Из корня проекта:

```bash
chmod +x deploy/deploy.sh deploy/enable-ssl.sh deploy/renew-ssl.sh
cp .env.production.example .env
# заполните .env
./deploy/deploy.sh
SEED=1 ./deploy/deploy.sh
```

Первый запуск без `SEED=1` только поднимает контейнеры. Сид заполняет каталог и обновляет товары по slug, поэтому на живой базе его без нужды не запускайте: он перезапишет цены и описания.

После запуска:

- сайт: `http://IP-сервера/`
- API: `http://IP-сервера/api/health`
- админка: `/admin`

Сразу смените пароль админа.

Проверка:

```bash
docker compose -f docker-compose.prod.yml ps
curl -s http://127.0.0.1/api/health
```

### Обновление

```bash
git pull
./deploy/deploy.sh
```

База и фото лежат в томах `eco_mongo_data` и `eco_uploads`. Пересборка их не стирает.

### Логи

```bash
docker compose -f docker-compose.prod.yml logs -f web
docker compose -f docker-compose.prod.yml logs -f api
docker compose -f docker-compose.prod.yml logs -f nginx
```

Остановить, данные сохранить:

```bash
docker compose -f docker-compose.prod.yml down
```

Остановить и удалить базу с фото:

```bash
docker compose -f docker-compose.prod.yml down -v
```

---

## Вариант 2. PM2 и nginx на сервере

MongoDB должна уже отвечать. API читает `server/.env`, сайт на сборке читает `.env`.

```bash
chmod +x deploy/pm2.sh deploy/enable-ssl.sh deploy/renew-ssl.sh
cp .env.production.example .env
cp server/.env.example server/.env
# заполните оба файла, в server/.env поставьте HOST=127.0.0.1
./deploy/pm2.sh
SEED=1 ./deploy/pm2.sh
```

Автозапуск после перезагрузки сервера:

```bash
pm2 startup
# выполните команду, которую напечатает pm2
pm2 save
```

Поставьте nginx:

```bash
sudo mkdir -p /var/www/certbot
sudo cp deploy/nginx.host.conf /etc/nginx/sites-available/eco-masterskaya
sudo ln -sf /etc/nginx/sites-available/eco-masterskaya /etc/nginx/sites-enabled/eco-masterskaya
sudo nginx -t
sudo systemctl reload nginx
```

Если на сервере уже есть сайт по умолчанию, отключите его:

```bash
sudo rm -f /etc/nginx/sites-enabled/default
sudo nginx -t && sudo systemctl reload nginx
```

Проверка процессов:

```bash
pm2 status
curl -s http://127.0.0.1:4000/api/health
curl -sI http://127.0.0.1:3000
```

### Обновление без Docker

```bash
git pull
./deploy/pm2.sh
```

### Логи PM2

```bash
pm2 logs eco-api
pm2 logs eco-web
pm2 restart eco-api
pm2 restart eco-web
```

---

## HTTPS

Прод без HTTPS не оставляйте: браузер ограничивает формы и вход.

Let's Encrypt выпускает сертификат только на зарегистрированный домен. На `localhost` и на голый IP сертификат не выдаётся. В шаблоне стоит `эко-мастерская.рф`: A-запись этого домена должна смотреть на IP сервера. Для сертификата и nginx скрипт сам переводит имя в технический вид `xn----8sbatwdlowicj0lrb.xn--p1ai`.

Порядок:

1. Домен куплен, в DNS есть A-запись на сервер
2. Сайт уже открывается по `http://эко-мастерская.рф`
3. Открыты порты 80 и 443
4. Запуск выпуска

Docker, на самом сервере:

```bash
# DOMAIN и SSL_EMAIL можно взять из .env
./deploy/enable-ssl.sh
# или явно:
./deploy/enable-ssl.sh эко-мастерская.рф
```

PM2:

```bash
./deploy/enable-ssl.sh эко-мастерская.рф --host
```

Скрипт проверяет DNS, выпускает сертификат и переключает nginx на HTTPS. Если `www` ещё не указывает на сервер, в сертификат попадёт только основной домен.

Сертификаты Docker лежат в `deploy/letsencrypt/`. На хосте без Docker — в `/etc/letsencrypt/`.

После сертификата:

1. В `.env` и при PM2 ещё в `server/.env` замените `http://` на `https://эко-мастерская.рф`
2. Пересоберите сайт: `./deploy/deploy.sh` или `./deploy/pm2.sh`
3. Откройте `https://эко-мастерская.рф` и проверьте вход в админку

Продление:

```bash
./deploy/renew-ssl.sh
# или для PM2:
./deploy/renew-ssl.sh --host
```

Имеет смысл поставить ежедневный cron на сервере:

```bash
15 3 * * * cd /path/to/eco-masterskaya && ./deploy/renew-ssl.sh
# для PM2:
# 15 3 * * * cd /path/to/eco-masterskaya && ./deploy/renew-ssl.sh --host
```

---

## Резервная копия

Docker, база:

```bash
docker compose -f docker-compose.prod.yml exec mongo \
  mongodump -u "$MONGO_INITDB_ROOT_USERNAME" -p "$MONGO_INITDB_ROOT_PASSWORD" \
  --authenticationDatabase admin --db eco_masterskaya --archive=/tmp/eco.archive
docker compose -f docker-compose.prod.yml cp mongo:/tmp/eco.archive ./eco.archive
```

Docker, фото:

```bash
docker compose -f docker-compose.prod.yml cp api:/app/uploads ./uploads-backup
```

PM2, база:

```bash
mongodump --uri="$MONGODB_URI" --archive=./eco.archive
```

PM2, фото: скопируйте каталог `server/uploads`.

---

## Если что-то не работает

| Симптом | Что проверить |
|---|---|
| Сайт открывается, каталог пустой | `NEXT_PUBLIC_API_URL`, ответ `/api/health`, был ли сид |
| В консоли браузера CORS | `CLIENT_URL` совпадает с адресом в строке браузера |
| После HTTPS каталог ходит на старый адрес | пересоберите сайт, `NEXT_PUBLIC_*` берутся при сборке |
| Фото из админки не открываются | nginx отдаёт `/uploads/`, `PUBLIC_URL` равен адресу сайта |
| Админка не входит | сид прошёл, email и пароль из `.env` |
| 502 от nginx | Docker: `docker compose ps`. PM2: `pm2 status` |
| Let's Encrypt не выпускает сертификат | домен смотрит на этот сервер, порт 80 открыт, сайт уже отвечает по HTTP |
| Уведомления MAX не уходят | в образе API есть `server/certs`, задан `NODE_EXTRA_CA_CERTS` |
| Повторный сид сбил цены | так и задумано: сид обновляет товары по slug. На живой базе запускайте его только сознательно |

---

## Чеклист после выкладки

- [ ] Главная открывается по домену
- [ ] Каталог и цены на месте
- [ ] Карточка товара, корзина, заявка
- [ ] Админка входит, пароль сменён
- [ ] Загрузка фото в админке работает
- [ ] HTTPS включён, HTTP перенаправляет на HTTPS
- [ ] Сделана первая копия базы и фото
- [ ] PM2: `pm2 save` и `pm2 startup` выполнены
