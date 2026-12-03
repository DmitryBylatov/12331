# Полка

Личная фильмотека: 96 фильмов, сериалов, мультфильмов и аниме.
Сайт — `index.html`, собирается из `data/films.json` и `template.html`.
Android-приложение — Capacitor 7, package `com.dmitrybylatov.polka`.

## Сборка сайта

```powershell
npm.cmd install
npm.cmd run build:web
```

`build:web` вставляет `tools/watched.js` в `template.html`, собирает
`index.html` и готовит `www/` для Capacitor (постеры, шрифты, данные).

## Сборка Android APK

Нужны JDK 21 и Android SDK 35.

```powershell
$env:JAVA_HOME = "C:\Users\byloc\AppData\Local\Programs\jdk21\jdk-21.0.13.1+2"
npm.cmd run build:web
npx.cmd cap sync android
cd android
.\gradlew.bat assembleDebug
```

Готовый APK: `android\app\build\outputs\apk\debug\app-debug.apk`.

## Патчи коллекции

Новые произведения кладутся в `data/patches/*.json` и подмешиваются при
сборке. Формат и правила — в `data/patches/README.md`. Личные списки
привязаны к `id` произведения, поэтому патчи и обновления приложения их
не сбрасывают: не меняйте существующие `id`.

## Данные

- Личные списки хранятся в `localStorage` приложения.
- Синхронизация — через fine-grained GitHub token в разделе
  «Синхронизация»; файл `data/watched.json`.
