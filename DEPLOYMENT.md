# Развёртывание «Другим тоном»

## Текущий статус
- Web production build: проходит в GitHub Actions.
- Android/iOS TypeScript check: проходит в GitHub Actions.
- Supabase: проект активен, миграции 001–012 применены.
- Приём историй выключен и должен оставаться выключенным до юридической и security-проверки.
- Production deployment и APK пока не созданы.

## 1. Vercel — веб-платформа

Импортировать GitHub-репозиторий `ravil4269rfnz-sketch/-drugim-tonom` в Vercel и задать:

- Framework preset: Next.js
- Root Directory: `web`
- Build Command: `npm run build`
- Install Command: `npm install`
- Output Directory: оставить значение по умолчанию для Next.js

Production environment variables:
- `NEXT_PUBLIC_SUPABASE_URL=https://iahwmogdzusozbpuywqe.supabase.co`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — publishable key проекта Supabase (или legacy anon key). Использовать только публичный ключ.
- `NEXT_PUBLIC_STORY_INTAKE_ENABLED=false`

После импорта Vercel должен автоматически создавать preview deployments для pull request и production deployment для main. Не добавлять Supabase service-role key в Vercel client-side variables, GitHub или мобильное приложение.

## 2. Expo EAS — Android APK

Из каталога `mobile/` выполнить вход в Expo и связать проект:

```bash
npm install
npx eas-cli@latest login
npx eas-cli@latest build:configure
npx eas-cli@latest build --platform android --profile preview
```

Профиль `preview` уже настроен на внутреннюю сборку APK. Сначала один раз войдите в Expo и свяжите приложение с вашим Expo-проектом из каталога `mobile/`:

```bash
npx eas-cli@latest login
npx eas-cli@latest project:init
```

Команда добавит `expo.extra.eas.projectId` в `mobile/app.json`. Сохраните это изменение в GitHub. Затем создайте Expo access token в настройках аккаунта Expo и добавьте его в GitHub: **Repository → Settings → Secrets and variables → Actions → New repository secret**, имя секрета — `EXPO_TOKEN`. Не публикуйте токен в чате или исходном коде.

После этих двух действий можно открыть вкладку **Actions → Android APK → Run workflow**. Новый workflow `.github/workflows/android-apk.yml` соберёт APK через EAS и покажет ссылку на артефакт сборки в логе GitHub Actions. В workflow настроен только профиль `preview`.

Переменные мобильного приложения:
- `EXPO_PUBLIC_SUPABASE_URL=https://iahwmogdzusozbpuywqe.supabase.co`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` — только publishable/anon key.

## 3. Проверки перед публичным запуском

- Проверить регистрацию, вход, выход, восстановление доступа и сессии.
- Проверить доступ к приватным обращениям и уведомлениям двумя разными аккаунтами.
- Проверить редакторские роли только через доверенный серверный Auth Admin API.
- Провести юридическую проверку политики, согласий, сроков хранения и удаления данных для Казахстана.
- Настроить модерацию, обработку жалоб, удаление данных и инцидентный процесс.
- Не включать приём историй до завершения этих проверок.

## Важное ограничение

Наличие успешной CI-сборки не означает, что сайт опубликован или APK выпущен. Для фактического развёртывания нужны авторизованные аккаунты Vercel и Expo и подтверждённые project IDs/tokens.