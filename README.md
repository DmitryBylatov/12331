# Причал

Статический сайт с Android-приложениями Дмитрия Булатова. Два приложения:
«Полка» и «Морошка». У каждого — своя страница с презентацией, changelog,
характеристиками и прямой ссылкой на APK.

Сайт публикуется из репозитория `DmitryBylatov/movies` через GitHub Pages:
`https://dmitrybylatov.github.io/movies/`.

## Структура

```
index.html                 главная
apps/polka/index.html      страница Полки
apps/moroshka/index.html   страница Морошки
privacy.html               приватность
downloads/                 APK-файлы
assets/css/site.css        стили
assets/js/site.js          меню, появление секций
assets/fonts/              Unbounded + Nunito
assets/img/                иконки и скриншоты
```

Сборщика нет: это обычный HTML, CSS и JS. Достаточно открыть `index.html`
или запустить локальный сервер.

## Локальный просмотр

```powershell
python -m http.server 8080
```

Открыть `http://localhost:8080/`.

## Как обновить приложение

1. Положить новый APK в `downloads/` с именем `polka-X.Y.apk` или
   `moroshka-X.Y.apk`.
2. Обновить на странице приложения версию, дату, размер и ссылку на файл.
3. Добавить запись в блок «Обновления»: что добавлено, изменено и убрано.
4. Обновить историю версий и, если нужно, скриншоты в `assets/img/`.
5. Проверить, что кнопка скачивания ведёт на существующий файл.

## Публикация

GitHub Pages: ветка `main`, папка `/ (root)`. Файл `.nojekyll` уже добавлен,
чтобы GitHub не обрабатывал сайт через Jekyll.

После `git push` в `main` сайт обновляется автоматически. Настройка Pages:
Settings → Pages → Build and deployment → Deploy from a branch → `main` / `(root)`.

## Важно про APK

Сейчас на сайте лежат debug-сборки. Они ставятся вручную, но для обновления
поверх старой версии нужна та же подпись. Для Google Play нужен отдельный
release-ключ и подписанный APK/AAB.

## Контакты

Telegram: [@dmitru_fairy](https://t.me/dmitru_fairy)
