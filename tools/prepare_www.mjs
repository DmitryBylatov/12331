import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const www = path.join(root, "www");

fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www, { recursive: true });

fs.copyFileSync(path.join(root, "index.html"), path.join(www, "index.html"));

// Copy posters one by one. fs.cpSync crashes on this Windows setup.
const postersSrc = path.join(root, "posters");
const postersDst = path.join(www, "posters");
fs.mkdirSync(postersDst, { recursive: true });
let posters = 0;
for (const name of fs.readdirSync(postersSrc)) {
  const from = path.join(postersSrc, name);
  if (!fs.statSync(from).isFile()) continue;
  fs.copyFileSync(from, path.join(postersDst, name));
  posters++;
}

// Self-hosted fonts keep the app looking the same without a network.
const fontsSrc = path.join(root, "fonts");
const fontsDst = path.join(www, "fonts");
fs.mkdirSync(fontsDst, { recursive: true });
let fonts = 0;
for (const name of fs.readdirSync(fontsSrc)) {
  const from = path.join(fontsSrc, name);
  if (!fs.statSync(from).isFile()) continue;
  fs.copyFileSync(from, path.join(fontsDst, name));
  fonts++;
}

// A local copy is useful when the app starts without a network connection.
fs.mkdirSync(path.join(www, "data"), { recursive: true });
fs.copyFileSync(path.join(root, "data", "watched.json"), path.join(www, "data", "watched.json"));

console.log(`www prepared: index.html, ${posters} posters, ${fonts} font files, data/watched.json`);
