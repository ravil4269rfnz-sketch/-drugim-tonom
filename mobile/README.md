# Мобильное приложение «Другим тоном»

## Требования
- Node.js LTS
- npm
- Expo Go на Android для быстрого просмотра прототипа

## Запуск
```bash
cd mobile
npm install
npx expo start
```

Открой Expo Go на Android и отсканируй QR-код из терминала.

## Сборка APK через EAS
После установки EAS CLI и входа в Expo:
```bash
npm install -g eas-cli
eas login
eas build:configure
eas build --platform android --profile preview
```

Профиль preview настроен на APK. Для публикации в Google Play потребуется отдельная production-сборка и проверка требований магазина.


## Supabase mobile configuration

Create `mobile/.env` (never commit it) with:
- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

Use the project's publishable/anon key only. Never put a service-role key in the mobile app. The mobile app stores the user's session using platform AsyncStorage; use a device lock and do not share the phone while signed in.
