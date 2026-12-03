import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const root = process.cwd();
const outDir = path.join(root, "fonts");
const cssUrl =
  "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Inter:wght@300;400;500;600&display=swap";
const ua =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36";

fs.mkdirSync(outDir, { recursive: true });

const css = await fetch(cssUrl, { headers: { "User-Agent": ua } }).then((r) => {
  if (!r.ok) throw new Error(`fonts css: ${r.status}`);
  return r.text();
});

const urls = [...new Set([...css.matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map((m) => m[1]))];
console.log(`font files: ${urls.length}`);

const localByUrl = new Map();
for (const url of urls) {
  const hash = crypto.createHash("sha1").update(url).digest("hex").slice(0, 10);
  const name = `${hash}.woff2`;
  const dest = path.join(outDir, name);
  if (!fs.existsSync(dest)) {
    const buf = Buffer.from(await fetch(url, { headers: { "User-Agent": ua } }).then((r) => r.arrayBuffer()));
    fs.writeFileSync(dest, buf);
  }
  localByUrl.set(url, name);
}

const localCss = css.replace(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g, (_, url) => `url(${localByUrl.get(url)})`);
fs.writeFileSync(path.join(outDir, "fonts.css"), localCss);

console.log(`fonts.css written: ${localByUrl.size} files`);
