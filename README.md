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

## Виджеты

В приложении три виджета для рабочего экрана:

- «Случайный фильм» — показывает свободное произведение и кнопку «Другой»;
- «Коллекция» — счётчики фильмов, сериалов, мультфильмов и аниме;
- «Мои списки» — счётчики просмотренного, листа ожидания, годноты и корзины.

Данные для виджетов обновляются из веб-части через плагин `WidgetData`
в `SharedPreferences` (`polka_widgets`). Нажатие на виджет открывает
карточку фильма или нужный раздел через `polka://`.

## Данные

- Личные списки хранятся только в `localStorage` приложения.
- Синхронизация между устройствами не используется: история не покидает устройство.
