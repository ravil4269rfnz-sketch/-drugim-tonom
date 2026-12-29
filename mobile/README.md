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
