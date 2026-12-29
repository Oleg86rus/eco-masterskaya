# Эко-мастерская

Сайт и API эко-мастерской (Сургут): сыродавленное масло, натуральное мыло, баттеры, мука, жмых, ферментированные напитки, услуги парения.

| Слой | Технологии |
|------|------------|
| Frontend | Next.js (App Router), TypeScript, Tailwind CSS, FSD |
| Backend | Node.js, Express, MongoDB, Mongoose, JWT, Multer, Sharp |
| Уведомления | Telegram Bot API, MAX Bot API |

---

## Быстрый старт

### 1. База данных

```bash
cd server
cp .env.example .env
# задайте MONGO_INITDB_ROOT_PASSWORD и тот же пароль в MONGODB_URI
docker compose up -d
```

### 2. API

```bash
cd server
# .env уже скопирован на шаге 1
# заполните JWT_SECRET, при необходимости MAX_*/TELEGRAM_*
npm install
npm run seed          # тестовые данные + админ
npm run dev           # http://localhost:4000
```

Админ создаётся при seed из `SEED_ADMIN_EMAIL` и `SEED_ADMIN_PASSWORD` в `server/.env`.

### 3. Frontend

```bash
# из корня eco-masterskaya
cp .env.local.example .env.local
npm install
npm run dev           # http://localhost:3000
```

`.env.local` (пример):

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

---

## Прод и деплой

Полная инструкция: [docs/DEPLOY.md](docs/DEPLOY.md). Краткий указатель по скриптам: [deploy/README.md](deploy/README.md).

Снаружи всегда nginx. Приложения слушают только localhost или внутреннюю сеть Docker.

Docker:

```bash
cp .env.production.example .env
./deploy/deploy.sh
SEED=1 ./deploy/deploy.sh
./deploy/enable-ssl.sh эко-мастерская.рф
./deploy/renew-ssl.sh
```

PM2 и nginx на сервере:

```bash
cp .env.production.example .env
cp server/.env.example server/.env
./deploy/pm2.sh
SEED=1 ./deploy/pm2.sh
./deploy/enable-ssl.sh эко-мастерская.рф --host
./deploy/renew-ssl.sh --host
```

## Структура репозитория

```
eco-masterskaya/
├── src/                    # Frontend (FSD)
│   ├── app/                # Страницы Next.js App Router
│   ├── widgets/            # Header, Footer, Breadcrumbs
│   ├── features/           # cart, auth, favorites
│   └── shared/             # ui, api, lib, styles
├── public/                 # Статика, логотип, images/
├── server/                 # Backend API
│   ├── src/
│   │   ├── models/         # Mongoose-модели
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── services/       # notify (Telegram/MAX)
│   │   └── middleware/
│   ├── uploads/            # Загруженные фото (не в git)
│   ├── certs/              # CA для MAX (RU Trusted)
│   └── docker-compose.yml  # MongoDB для локальной разработки
├── deploy/                 # nginx, скрипты Docker и PM2
├── docs/DEPLOY.md          # инструкция по проду
├── ecosystem.config.cjs    # процессы PM2
├── docker-compose.prod.yml
├── .env.local.example
├── .env.production.example
├── server/.env.example
└── README.md
```

Подробности API: **[server/README.md](./server/README.md)**.

---

## Git: что игнорировать и как подключить репозиторий

Файл **`.gitignore`** уже настроен. В git **не попадают**:

- `node_modules/`, `.next/`
- `.env`, `.env.local`, `server/.env` (секреты)
- `server/uploads/*` (фото с сервера; остаётся только `.gitkeep`)
- логи, кэш IDE

**Коммитятся** примеры окружения: `.env.local.example`, `.env.production.example`, `server/.env.example`.

### Первый push на GitHub / GitLab

```bash
cd eco-masterskaya

# если ещё не репозиторий
git init
git branch -M main

git add .
git status   # проверьте: нет .env и uploads с фото

git commit -m "Initial commit: Эко-мастерская (Next.js + API)"

# создайте пустой репозиторий на GitHub/GitLab, затем:
git remote add origin https://github.com/ВАШ_ЛОГИН/eco-masterskaya.git
# или SSH:
# git remote add origin git@github.com:ВАШ_ЛОГИН/eco-masterskaya.git

git push -u origin main
```

### Клонирование на другой машине

```bash
git clone https://github.com/ВАШ_ЛОГИН/eco-masterskaya.git
cd eco-masterskaya

cp .env.local.example .env.local
cp server/.env.example server/.env
# заполните секреты локально — файлы не из git
# задайте пароль MongoDB и тот же пароль в MONGODB_URI

cd server && npm install && docker compose up -d && npm run seed && npm run dev
# другой терминал:
cd .. && npm install && npm run dev
```

### Типичные ошибки

| Проблема | Решение |
|----------|---------|
| Закоммитили `.env` | Смените секреты, удалите из индекса: `git rm --cached server/.env .env.local` |
| Пустой каталог после clone | Нужны `npm install` и свои `.env` |
| Нет фото товаров | Они в `uploads/` на сервере, не в git — загрузите снова через админку |

Подробный чеклист: **[docs/GIT.md](./docs/GIT.md)**.

---

## Основные возможности

- Каталог с вариантами (объём/вес), корзина, избранное  
- Услуги парения, заявки, уведомления в MAX/Telegram  
- Админка: CRUD товаров/услуг, заказы, статусы позиций, загрузка фото со сжатием  
- SEO: meta, sitemap, robots, JSON-LD (Product, FAQ, LocalBusiness)  
- Адаптив, скелетоны загрузки, заглушки изображений  

---

## Документация в коде

- Модели MongoDB: комментарии в `server/src/models/`  
- Публичные UI-хелперы: JSDoc в `src/shared/ui/`  
- SEO-хелперы: `src/shared/lib/seo.ts`, `product-seo.ts`  
- Статусы заказов: `src/shared/lib/order-status.ts`  

Имена слоёв FSD отражают назначение (`features/cart`, `widgets/header`).

---

## Продакшен (кратко)

1. Один домен: сайт на `/`, API на `/api`, фото на `/uploads`  
2. `NEXT_PUBLIC_SITE_URL` и `NEXT_PUBLIC_API_URL` с `https://` после выпуска сертификата  
3. Сильный `JWT_SECRET`, база не публикуется наружу  
4. Не коммитьте `.env`; uploads и бэкап БД храните отдельно  
5. Пошагово: [docs/DEPLOY.md](docs/DEPLOY.md)  

---

**Бренд:** Эко-мастерская · **Город:** Сургут
# eco-masterskaya
