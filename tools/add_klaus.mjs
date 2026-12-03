import fs from "node:fs";
import https from "node:https";

const payload = JSON.parse(fs.readFileSync("data/films.json", "utf8"));
if (!payload.films.some((f) => f.id === "957887")) {
  payload.films.push({
    id: "957887",
    kind: "film",
    type: "Movie",
    title: "Клаус",
    original: "Klaus",
    year: "2019",
    genres: ["мультфильм", "семейный", "комедия", "приключения"],
    rating: 8.669,
    votes: 208694,
    desc: "Владелец почтовой империи, чтобы научить ленивого отпрыска по имени Джеспер уму-разуму, отправляет его на крайний север в город Смиренсбург. Тот должен организовать там почтовое отделение и за год обработать не менее 6000 писем. Прибыв на место, парень оказывается в зоне боевых действий: два семейных клана, так уж исторически сложилось, питают взаимную ненависть и свято чтут многовековую традицию при любой возможности мутузить друг друга и делать пакости. Уже практически отчаявшись, Джеспер посещает лесного отшельника по имени Клаус, и их знакомство положит начало удивительным событиям.",
    poster: "https://cdnrrviubnyuntopbez5.svc.cdn.yandex.net/get-kinopoisk-image/1773646/279f9f19-6a29-4fae-935e-54ddf80c653b/600x900",
    url: "https://www.kinopoisk.ru/film/957887/",
    country: ["Испания", "Великобритания", "США", "Австрия", "Канада", "Франция"],
    director: ["Серхио Паблос", "Карлос Мартинес Лопес"],
    cast: ["Джейсон Шварцман", "Дж.К. Симмонс", "Джоан Кьюсак", "Рашида Джонс"],
    duration: 96,
    note: "Опознан по кадрам: старик Клаус; в ролике — «Почтальон отправил детей учиться в школу».",
    posterFile: "posters/957887.webp",
  });
  fs.writeFileSync("data/films.json", JSON.stringify(payload, null, 1), "utf8");
  console.log("added Klaus");
} else console.log("Klaus exists");

if (!fs.existsSync("posters/957887.webp")) {
  const url = "https://cdnrrviubnyuntopbez5.svc.cdn.yandex.net/get-kinopoisk-image/1773646/279f9f19-6a29-4fae-935e-54ddf80c653b/600x900";
  await new Promise((resolve) => {
    https.get(url, (res) => {
      if (res.statusCode !== 200) return resolve();
      const f = fs.createWriteStream("posters/957887.webp");
      res.pipe(f);
      f.on("finish", () => { f.close(); console.log("poster saved"); resolve(); });
    }).on("error", resolve);
  });
}
