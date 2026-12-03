import fs from "node:fs";

const templatePath = "template.html";
const jsPath = "tools/watched.js";
const template = fs.readFileSync(templatePath, "utf8");
const js = fs.readFileSync(jsPath, "utf8").trim();

const start = template.lastIndexOf("<script>");
const end = template.indexOf("</script>", start);
if (start < 0 || end < 0) throw new Error("inline script not found");

const out = template.slice(0, start + "<script>".length) + "\n" + js + "\n" + template.slice(end);
fs.writeFileSync(templatePath, out, "utf8");
console.log("patched", out.length);
