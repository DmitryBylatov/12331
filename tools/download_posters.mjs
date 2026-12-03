import { readFile, writeFile, mkdir } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const data = JSON.parse(await readFile(path.join(root, "data", "films.json"), "utf8"));
const dir = path.join(root, "posters");
await mkdir(dir, { recursive: true });

let ok = 0;
const failed = [];
const queue = data.films.filter((f) => f.poster);

async function worker() {
  while (queue.length) {
    const film = queue.shift();
    try {
      const res = await fetch(film.poster, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          Accept: "image/avif,image/webp,image/apng,image/*,*/*;q=0.8",
        },
      });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 2000) throw new Error("too small " + buf.length);
      const ct = res.headers.get("content-type") || "";
      const ext = ct.includes("png") ? "png" : ct.includes("webp") ? "webp" : "jpg";
      await writeFile(path.join(dir, `${film.id}.${ext}`), buf);
      film.posterFile = `posters/${film.id}.${ext}`;
      ok++;
      process.stdout.write(`ok ${film.id} ${film.title} ${Math.round(buf.length / 1024)}kb\n`);
    } catch (e) {
      failed.push(`${film.id} ${film.title}: ${e.message}`);
    }
  }
}

await Promise.all(Array.from({ length: 6 }, worker));
await writeFile(path.join(root, "data", "films.json"), JSON.stringify(data, null, 1), "utf8");
console.log(`\ndownloaded ${ok}, failed ${failed.length}`);
for (const f of failed) console.log("FAIL", f);
