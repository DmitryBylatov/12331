import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const payload = JSON.parse(await readFile(path.join(root, "data", "films.json"), "utf8"));
const template = await readFile(path.join(root, "template.html"), "utf8");

const stripIds = ["7378605", "628328", "7518867", "464475", "4541515", "6712328", "8958690", "9834156"];

const films = payload.films.map((f) => {
  const out = { ...f };
  if (out.id === "5782342") out.title = "Angry Birds 3";
  if (out.posterFile) out.posterFile = out.posterFile.replace(/\\/g, "/");
  out.shortDesc = shortDesc(out.desc);
  return out;
});

function shortDesc(text, max = 118) {
  const s = String(text || "").replace(/\s+/g, " ").trim();
  if (!s) return "";
  if (s.length <= max) return s;
  const slice = s.slice(0, max);
  const sentence = slice.match(/^([\s\S]*[.!?])\s/);
  if (sentence && sentence[1].length >= 58) return sentence[1];
  const cut = slice.replace(/\s+\S*$/, "").replace(/[.,;:!?—–-]+$/, "");
  return cut + "…";
}

const category = (f) => {
  if (f.genres.some((g) => /аниме/i.test(g))) return "anime";
  if (f.genres.some((g) => /мультфильм|анимац/i.test(g))) return "cartoon";
  return f.kind === "series" ? "series" : "film";
};
const total = films.length;
const filmCount = films.filter((f) => category(f) === "film").length;
const seriesCount = films.filter((f) => category(f) === "series").length;
const cartoonCount = films.filter((f) => category(f) === "cartoon").length;
const animeCount = films.filter((f) => category(f) === "anime").length;
const rated = films.filter((f) => f.rating != null);
const avg = (rated.reduce((s, f) => s + f.rating, 0) / rated.length).toFixed(1).replace(".", ",");
const plural = (n, forms) => {
  const a = Math.abs(n) % 100, b = a % 10;
  if (a > 10 && a < 20) return forms[2];
  if (b > 1 && b < 5) return forms[1];
  if (b === 1) return forms[0];
  return forms[2];
};
const totalLabel = `${total} ${plural(total, ["название", "названия", "названий"])}`;
const years = films.map((f) => Number(f.year)).filter((y) => Number.isFinite(y));
const yearMin = Math.min(...years), yearMax = Math.max(...years);
const yearRange = `${yearMin}—${yearMax}`;

const esc = (s) =>
  String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const strip = stripIds
  .map((id) => films.find((f) => f.id === id))
  .filter((f) => f && f.posterFile)
  .map(
    (f) =>
      `        <a href="${esc(f.url)}" target="_blank" rel="noopener" aria-label="Открыть «${esc(f.title)}» на Кинопоиске"><img src="${esc(f.posterFile)}" alt="Постер «${esc(f.title)}»" loading="eager" decoding="async"></a>`
  )
  .join("\n");

const dataJson = JSON.stringify(films).replace(/<\/script/gi, "<\\/script");

const html = template
  .replaceAll("__DATA__", dataJson)
  .replaceAll("__SOURCE__", esc(payload.source))
  .replaceAll("__TOTAL__", String(total))
  .replaceAll("__TOTAL_LABEL__", totalLabel)
  .replaceAll("__YEARS__", yearRange)
  .replaceAll("__FILMS__", String(filmCount))
  .replaceAll("__SERIES__", String(seriesCount))
  .replaceAll("__RATED__", String(rated.length))
  .replaceAll("__CARTOONS__", String(cartoonCount))
  .replaceAll("__ANIME__", String(animeCount))
  .replaceAll("__AVG__", avg)
  .replaceAll("__STRIP__", strip);

await writeFile(path.join(root, "index.html"), html, "utf8");
console.log(`index.html written: ${total} titles (${filmCount} films, ${seriesCount} series, ${cartoonCount} cartoons, ${animeCount} anime), avg ${avg}, ${rated.length} rated`);
