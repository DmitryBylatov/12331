const url = "https://www.kinopoisk.ru/film/7518867/";
const r = await fetch(url, {
  headers: {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    "Accept-Language": "ru-RU,ru;q=0.9",
    Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
  },
});
const t = await r.text();
console.log("status", r.status, "len", t.length);
const m = t.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
console.log(m ? m[1].slice(0, 300) : "no ld");
console.log(t.slice(0, 300).replace(/\s+/g, " "));
