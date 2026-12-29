# API Эко-мастерская

Backend на **Node.js (Express) + MongoDB (Mongoose)**.

## Возможности

- JWT-авторизация (клиент / админ / менеджер)
- CRUD категорий, товаров, вариантов объёма, услуг парения
- Заказы с **отдельным статусом по каждой позиции**
- Публичное чтение каталога, защищённая админка

---

## Быстрый старт (локально на macOS / Windows / Linux)

### 1. MongoDB

**Вариант A — Docker (удобно):**

```bash
cd server
docker compose up -d
```

**Вариант B — локальная установка:**  
[https://www.mongodb.com/docs/manual/installation/](https://www.mongodb.com/docs/manual/installation/)

**Вариант C — MongoDB Atlas (облако):** создайте cluster и скопируйте connection string.

### 2. Настройка env

```bash
cd server
cp .env.example .env
```

Отредактируйте `.env` при необходимости. Задайте пароль MongoDB и тот же пароль в URI:

```
MONGO_INITDB_ROOT_USERNAME=eco
MONGO_INITDB_ROOT_PASSWORD=случайная_строка
MONGODB_URI=mongodb://eco:случайная_строка@127.0.0.1:27017/eco_masterskaya?authSource=admin
JWT_SECRET=любая_длинная_случайная_строка
CLIENT_URL=http://localhost:3000
PORT=4000
```

### 3. Установка и seed

```bash
npm install
npm run seed
npm run dev
```

API: `http://localhost:4000/api`  
Health: `http://localhost:4000/api/health`

### Пользователи после seed

Администратор создаётся из `SEED_ADMIN_EMAIL` и `SEED_ADMIN_PASSWORD` в `.env`. Пароль задаётся только там.

Для локальной проверки seed может создать клиента `client@test.ru`.

---

## Связь с фронтендом (Next.js)

В Next.js добавьте:

```env
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

Запросы с токеном:

```http
Authorization: Bearer <jwt>
```

CORS настроен на `CLIENT_URL` из `.env`.

---

## Модели и связи

```
User
Category 1──* Product
Product *── variants[] (embedded)
BanyaService
Order
  └── items[] (embedded)
        ├── type: product | service
        ├── product? → Product
        ├── service? → BanyaService
        ├── status (на каждую позицию!)
        └── price, quantity, variantLabel
```

### Статусы позиции и заказа

`new` → `confirmed` → `processing` → `ready` → `done`  
также: `cancelled`

При смене статуса позиции общий статус заказа пересчитывается автоматически.

---

## API

Базовый префикс: `/api`

### Auth

| Method | Path | Доступ | Описание |
|--------|------|--------|----------|
| POST | `/auth/register` | public | Регистрация клиента |
| POST | `/auth/login` | public | Вход → `{ token, user }` |
| GET | `/auth/me` | auth | Текущий пользователь |

### Categories

| Method | Path | Доступ |
|--------|------|--------|
| GET | `/categories` | public |
| GET | `/categories/:id` | public |
| POST | `/categories` | admin/manager |
| PATCH | `/categories/:id` | admin/manager |
| DELETE | `/categories/:id` | admin |

### Products

| Method | Path | Доступ |
|--------|------|--------|
| GET | `/products` | public (`?category=&all=1`) |
| GET | `/products/:id` | public (id или slug) |
| POST | `/products` | admin/manager |
| PATCH | `/products/:id` | admin/manager |
| DELETE | `/products/:id` | admin |
| POST | `/products/:id/variants` | admin/manager |
| PATCH | `/products/:id/variants/:variantId` | admin/manager |
| DELETE | `/products/:id/variants/:variantId` | admin/manager |

### Banya

| Method | Path | Доступ |
|--------|------|--------|
| GET | `/banya` | public |
| GET | `/banya/:id` | public |
| POST | `/banya` | admin/manager |
| PATCH | `/banya/:id` | admin/manager |
| DELETE | `/banya/:id` | admin |

### Orders

| Method | Path | Доступ | Описание |
|--------|------|--------|----------|
| POST | `/orders` | public/auth | Создать заказ (корзина) |
| GET | `/orders` | auth | Список (свои / все для admin) |
| GET | `/orders/:id` | auth | Один заказ |
| PATCH | `/orders/:id/status` | admin/manager | Статус всего заказа (`syncItems?: true`) |
| PATCH | `/orders/:id/items/:itemId/status` | admin/manager | **Статус одной позиции** |
| DELETE | `/orders/:id` | admin | Удалить |

#### Пример создания заказа

```json
POST /api/orders
{
  "customerName": "Иван",
  "customerPhone": "+79991234567",
  "customerEmail": "ivan@test.ru",
  "comment": "Позвоните после 18:00",
  "items": [
    {
      "type": "product",
      "product": "64f...",
      "name": "Льняное масло",
      "variantLabel": "200 мл",
      "price": 510,
      "quantity": 2
    },
    {
      "type": "service",
      "service": "64f...",
      "name": "Индивидуальное парение",
      "variantLabel": "2 часа",
      "price": 7000,
      "quantity": 1
    }
  ]
}
```

#### Смена статуса позиции

```json
PATCH /api/orders/:orderId/items/:itemId/status
{
  "status": "processing",
  "statusNote": "Готовим масло"
}
```

---

## Git

Рекомендуемая структура репозитория (монорепо):

```
eco-masterskaya/
├── (Next.js frontend)
├── server/          ← этот backend
│   ├── src/
│   ├── .env.example
│   ├── docker-compose.yml
│   └── README.md
├── .gitignore
└── README.md
```

В `.gitignore` обязательно:

```
node_modules/
.env
.next/
*.log
```

**Не коммитьте** `.env` с секретами. Только `.env.example`.

### Деплой API (кратко)

1. MongoDB Atlas + Railway / Render / VPS
2. Variables: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL`, `PORT`
3. На сервере удобнее общий запуск из корня: Docker `./deploy/deploy.sh` или PM2 `./deploy/pm2.sh`. Инструкция: [docs/DEPLOY.md](../docs/DEPLOY.md)

---

## Скрипты

| Команда | Описание |
|---------|----------|
| `npm run dev` | Сервер с автоперезапуском |
| `npm start` | Продакшен-запуск |
| `npm run seed` | Админ + демо-каталог |

---

## Дальше (интеграция с фронтом)

1. Заменить localStorage-корзину/заказы на вызовы `/api/orders`
2. В админке — CRUD через API
3. Статусы позиций — `PATCH .../items/:id/status`
4. Логин — `POST /api/auth/login`, хранить JWT

## Автоперезапуск

```bash
# только API (следит за изменениями в server/src)
cd server && npm run dev

# фронт + API одной командой из корня проекта
npm install          # подтянет concurrently
npm run dev:all
```

Next.js (`npm run dev`) сам делает hot-reload.
API перезапускается через `node --watch` при любом изменении в `server/src`.

