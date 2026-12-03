import fs from "node:fs";
import https from "node:https";

const payload = JSON.parse(fs.readFileSync("data/films.json", "utf8"));
if (!payload.films.some((f) => f.id === "843221")) {
  payload.films.push({
    id: "843221",
    kind: "series",
    type: "TVSeries",
    title: "Паразит: Учение о жизни",
    original: "Kiseijuu: Sei no Kakuritsu",
    year: "2014",
    genres: ["аниме", "мультфильм", "ужасы", "драма", "фантастика"],
    rating: 8.181,
    votes: 205630,
    desc: "Паразиты — создания, живущие за счёт своего носителя. Обладают совершенно нечеловеческой силой. Посланные небом, они должны проникать в мозг человека для полной власти над носителем. Но кому как повезёт. Именно неудача одного паразита спасает жизнь школьника Синъити Идзуми. Но и эта же неудача делает его носителем этого загадочного существа, обрекая Синъити на постоянную борьбу за выживание с другими, более сильными паразитами.",
    poster: "https://cdnrrviubnyuntopbez5.svc.cdn.yandex.net/get-kinopoisk-image/4303601/61f55be4-9ae3-433c-8f10-9ba043a586b0/600x900",
    url: "https://www.kinopoisk.ru/series/843221/",
    country: ["Япония"],
    director: ["Кэнъити Симидзу", "Юки Инаба", "Кэнъити Кавамура", "Митита Сираиси"],
    cast: ["Нобунага Симадзаки", "Ая Хирано", "Масаки Аидзава", "Такая Аояги"],
    duration: null,
    note: "Опознан по кадрам: белые паразиты; в ролике — «Уборщик оказался монстром».",
    posterFile: "posters/843221.webp",
  });
  fs.writeFileSync("data/films.json", JSON.stringify(payload, null, 1), "utf8");
  console.log("added Parasyte");
} else console.log("Parasyte exists");

if (!fs.existsSync("posters/843221.webp")) {
  const url = "https://cdnrrviubnyuntopbez5.svc.cdn.yandex.net/get-kinopoisk-image/4303601/61f55be4-9ae3-433c-8f10-9ba043a586b0/600x900";
  await new Promise((resolve) => {
    https.get(url, (res) => {
      if (res.statusCode !== 200) return resolve();
      const f = fs.createWriteStream("posters/843221.webp");
      res.pipe(f);
      f.on("finish", () => { f.close(); console.log("poster saved"); resolve(); });
    }).on("error", resolve);
  });
}
