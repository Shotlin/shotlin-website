// Copies the static export (out/) into the shotlin.in site at web/public/laundry, so it is served at /laundry.
import { cpSync, existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "out");
const target = resolve(root, "../web/public/laundry");
if (!existsSync(out)) throw new Error("Run `next build` first: out/ is missing");
rmSync(target, { recursive: true, force: true });
mkdirSync(target, { recursive: true });
cpSync(out, target, { recursive: true });
// Pages are served as /laundry/counter-checklist, which the site maps to counter-checklist/index.html.
for (const name of readdirSync(target)) {
  const file = join(target, name);
  if (name.endsWith(".html") && name !== "index.html" && name !== "404.html" && statSync(file).isFile()) {
    const dir = join(target, name.replace(/\.html$/, ""));
    mkdirSync(dir, { recursive: true });
    renameSync(file, join(dir, "index.html"));
  }
}
for (const junk of ["404.html", "404", "_not-found", "__next._full.txt"]) rmSync(join(target, junk), { recursive: true, force: true });
const sweep = (dir) => { for (const n of readdirSync(dir)) { const f = join(dir, n); if (statSync(f).isDirectory()) sweep(f); else if (n.startsWith("__next") || n.endsWith(".txt")) rmSync(f, { force: true }); } };
sweep(target);
console.log("published to", target);
