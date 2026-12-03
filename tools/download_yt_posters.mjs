import fs from "node:fs";
import https from "node:https";

const metas = JSON.parse(fs.readFileSync("data/yt_meta.json", "utf8").replace(/^\uFEFF/, ""));
const todo = metas.filter((m) => m.ld?.image && !fs.existsSync(`posters/${m.id}.webp`));

function get(url, dest) {
  return new Promise((resolve) => {
    const req = https.get(url, (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        resolve({ ok: false, status: res.statusCode });
        return;
      }
      const f = fs.createWriteStream(dest);
      res.pipe(f);
      f.on("finish", () => {
        f.close();
        resolve({ ok: true, size: fs.statSync(dest).size });
      });
      f.on("error", () => resolve({ ok: false }));
    });
    req.on("error", () => resolve({ ok: false }));
    req.setTimeout(20000, () => {
      req.destroy();
      resolve({ ok: false, timeout: true });
    });
  });
}

let ok = 0, fail = [];
const queue = [...todo];
async function worker() {
  while (queue.length) {
    const m = queue.shift();
    const res = await get(m.ld.image, `posters/${m.id}.webp`);
    if (res.ok) ok++;
    else fail.push({ id: m.id, title: m.ld.name, res });
  }
}
await Promise.all(Array.from({ length: 6 }, worker));
console.log("downloaded", ok, "failed", fail.length);
if (fail.length) console.log(fail);
