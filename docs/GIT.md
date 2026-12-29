# Сопряжение проекта с Git

## Зачем `.gitignore`

Секреты (токены ботов, JWT), зависимости и пользовательские файлы не должны попадать в удалённый репозиторий.

Игнорируется:

| Путь | Причина |
|------|---------|
| `node_modules/` | ставится через `npm install` |
| `.next/` | сборка Next.js |
| `.env`, `.env.local`, `server/.env` | пароли и токены |
| `server/uploads/*` | фото, загруженные в админке |

Не игнорируется (нужно в репозитории):

- исходники `src/`, `server/src/`
- `.env.local.example`, `.env.production.example`, `server/.env.example`
- `server/uploads/.gitkeep`
- `public/` (логотип, общие картинки разделов)

## Инициализация (новый репозиторий)

```bash
cd eco-masterskaya
git init
git branch -M main
git add .
git status
git commit -m "chore: initial import Эко-мастерская"
git remote add origin <URL_РЕПОЗИТОРИЯ>
git push -u origin main
```

## Уже есть remote

```bash
git remote -v
git pull origin main
# правки...
git add -A
git commit -m "feat: краткое описание"
git push
```

## Проверка перед commit

```bash
git status
git diff --cached
# не должно быть .env, server/.env, файлов из uploads
```

Если секрет уже попал в историю — смените токены/пароли и уберите файл из индекса:

```bash
git rm --cached server/.env .env.local
git commit -m "chore: stop tracking env files"
```

## .gitattributes (опционально)

В корне можно добавить `.gitattributes` для единых переводов строк (уже добавлен в проект при наличии).

## CI (идея)

На push: `npm ci` + `npm run build` во frontend и проверка `server` (lint/start smoke). Секреты — только в переменных CI, не в репозитории.
