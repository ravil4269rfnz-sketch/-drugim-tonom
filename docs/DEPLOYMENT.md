# Публикация и проверка

## Веб-версия на Vercel
1. Открой https://vercel.com/new и войди через GitHub.
2. Импортируй репозиторий `ravil4269rfnz-sketch/-drugim-tonom`.
3. В настройках проекта укажи **Root Directory: web**.
4. Framework Preset: Next.js. Build Command и Output Directory оставь автоматическими.
5. Нажми Deploy.

Для этой демонстрационной версии переменные окружения не нужны.

## Проверка Android-прототипа
1. Установи Node.js LTS на компьютер.
2. Склонируй репозиторий и перейди в `mobile`.
3. Выполни `npm install`, затем `npx expo start`.
4. На Android открой Expo Go и отсканируй QR-код.

## APK
Для APK используется EAS Build:
```bash
cd mobile
npm install
npm install -g eas-cli
eas login
eas build --platform android --profile preview
```
Сборка выполняется в облаке Expo и требует входа в аккаунт Expo. APK появится после успешной сборки; сам исходный код в GitHub ещё не является APK.

## Перед публичным запуском
- заменить демонстрационный контактный адрес;
- проверить тексты и юридические документы;
- подключить домен;
- реализовать защищённый backend, приватное хранилище и модерацию;
- не открывать реальный приём личных историй до проверки защиты данных и согласий.
