# Развёртывание «Другим тоном»

## Текущий статус
- Web production build и Android/iOS TypeScript check проходили в GitHub Actions на последнем проверенном кодовом коммите.
- Supabase активен, миграции 001–012 применены.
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

После импорта Vercel автоматически создаёт preview deployments для pull request и production deployment для `main`. Не добавлять Supabase service-role key в Vercel client-side variables, GitHub или мобильное приложение.

## 2. Expo EAS — Android APK

Для первого связывания приложения нужен вход в Expo под аккаунтом владельца проекта. Из каталога `mobile/` выполнить:

```bash
npm install
npx eas-cli@latest login
npx eas-cli@latest project:init
```

Команда `project:init` (алиас `init`) связывает приложение с Expo-проектом и записывает `expo.extra.eas.projectId` в `mobile/app.json`. Сохраните получившееся изменение в GitHub. Не подставляйте случайный project ID.

Затем в Expo Dashboard откройте настройки проекта → **Environment variables** и добавьте для окружения `preview`:
- `EXPO_PUBLIC_SUPABASE_URL` = `https://iahwmogdzusozbpuywqe.supabase.co`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` = публичный publishable/anon key Supabase

Создайте Expo access token в настройках аккаунта Expo и добавьте его в GitHub: **Repository → Settings → Secrets and variables → Actions → New repository secret**. Имя секрета: `EXPO_TOKEN`. Токен нельзя публиковать в чате или исходном коде.

Перед запуском GitHub Actions необходимо хотя бы один раз выполнить интерактивную сборку из каталога `mobile/` командой `npx eas-cli@latest build --platform android --profile preview`. Она завершает первоначальную настройку проекта и Android signing credentials; следуйте запросам CLI. После успешной первой сборки откройте GitHub → **Actions → Android APK → Run workflow**. Workflow `.github/workflows/android-apk.yml` соберёт APK через EAS с профилем `preview`. Ссылка на готовую сборку появится в выводе шага EAS; APK можно скачать со страницы сборки Expo.

Профиль `preview` уже настроен на внутреннее распространение APK. Production-сборка и публикация в Google Play — отдельный этап.

## 3. Проверки перед публичным запуском
- Проверить регистрацию, вход, выход, восстановление доступа и сессии.
- Проверить доступ к приватным обращениям и уведомлениям двумя разными аккаунтами.
- Проверить редакторские роли только через доверенный серверный Auth Admin API.
- Провести юридическую проверку политики, согласий, сроков хранения и удаления данных для Казахстана.
- Настроить модерацию, обработку жалоб, удаление данных и инцидентный процесс.
- Не включать приём историй до завершения этих проверок.

## Важное ограничение

Наличие успешной CI-сборки не означает, что сайт опубликован или APK выпущен. Для фактического развёртывания нужны авторизованные аккаунты Vercel и Expo и подтверждённые project IDs/tokens. Секретные ключи не следует отправлять в переписке.