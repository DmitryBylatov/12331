import fs from "node:fs";

const decode = (s) =>
  String(s ?? "")
    .replace(/&amp;/g, "&")
    .replace(/&apos;|&#39;|&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&laquo;/g, "«")
    .replace(/&raquo;/g, "»")
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–")
    .replace(/\s+/g, " ")
    .trim();

const notes = {
  "874941": "В роликах встречается как «Игра Джеральда».",
  "1013343": "В русском прокате — «Вилли Вонка».",
  "853369": "В роликах — «Я герой».",
  "89540": "В роликах — «17 мгновений весны».",
  "257376": "Сериал 1997 года; в ролике — «Берсерк».",
  "5041149": "Документальный фильм; добавлен по ссылке.",
  "1112513": "Полное название на КП — «Властелин колец: Кольца власти».",
  "5351514": "Аниме-сериал.",
  "4922959": "В оригинале — DogMan.",
};

const payload = JSON.parse(fs.readFileSync("data/films.json", "utf8"));
const metas = JSON.parse(fs.readFileSync("data/yt_meta.json", "utf8").replace(/^\uFEFF/, ""));

const have = new Set(payload.films.map((f) => f.id));
const added = [];

for (const m of metas) {
  const ld = m.ld;
  if (!ld || !ld.name) continue;
  if (have.has(m.id)) continue;

  const kind = ld["@type"] === "TVSeries" ? "series" : "film";
  const genres = (ld.genre || []).map((g) => decode(g).toLowerCase());
  const rating = ld.aggregateRating?.ratingValue ?? null;
  const votes = ld.aggregateRating?.ratingCount ?? 0;
  const desc = decode(ld.description || m.meta || "");
  const original = decode(ld.alternateName || "");
  const duration = ld.timeRequired ? Number(ld.timeRequired) : null;

  const entry = {
    id: m.id,
    kind,
    type: ld["@type"],
    title: decode(ld.name),
    original: original && original.toLowerCase() !== decode(ld.name).toLowerCase() ? original : "",
    year: String(ld.datePublished || ""),
    genres,
    rating,
    votes,
    desc,
    poster: ld.image || "",
    url: ld.url || m.final,
    country: (ld.countryOfOrigin || []).map(decode),
    director: (ld.director || []).map((p) => decode(p.name)),
    cast: (ld.actor || []).slice(0, 4).map((p) => decode(p.name)),
    duration,
    note: notes[m.id] || "",
    posterFile: `posters/${m.id}.webp`,
  };

  if (!entry.title || !entry.year || !entry.desc || !entry.poster || !entry.url) {
    console.log("skip incomplete", m.id, entry.title, entry.year, !!entry.desc, !!entry.poster);
    continue;
  }

  added.push(entry);
  have.add(m.id);
}

payload.films.push(...added);
fs.writeFileSync("data/films.json", JSON.stringify(payload, null, 1), "utf8");

const cat = (f) => {
  if (f.genres.some((g) => /аниме/i.test(g))) return "anime";
  if (f.genres.some((g) => /мультфильм|анимац/i.test(g))) return "cartoon";
  return f.kind === "series" ? "series" : "film";
};
const counts = {};
for (const f of payload.films) counts[cat(f)] = (counts[cat(f)] || 0) + 1;
console.log("added", added.length, "total", payload.films.length, counts);
console.log(added.map((f) => `${f.id} ${f.kind} ${f.year} ${f.title}`).join("\n"));
