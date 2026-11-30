// Downloads the film clips, posters and photos (about 50 MB, generated with
// Higgsfield) into public/assets. They are kept out of git to keep the repo
// light; Vercel runs this before every build.
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import AdmZip from "adm-zip";

const ASSETS_URL =
  process.env.MAYOKA_ASSETS_URL ??
  "https://d2ol7oe51mr4n9.cloudfront.net/user_391d7fpDSeIetFSvgsB5M8H02gA/dc1ea473-d483-43e9-9146-e2406ba05479.zip";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const target = join(root, "public", "assets");
const marker = join(target, "world", "scene-06.mp4");

if (existsSync(marker) && !process.env.FORCE_ASSETS) {
  console.log("assets: already present");
  process.exit(0);
}
if (process.env.SKIP_ASSETS) {
  console.log("assets: skipped (SKIP_ASSETS)");
  process.exit(0);
}

console.log(`assets: downloading ${ASSETS_URL}`);
const res = await fetch(ASSETS_URL);
if (!res.ok) {
  console.error(`assets: download failed with HTTP ${res.status}`);
  process.exit(1);
}
const zip = new AdmZip(Buffer.from(await res.arrayBuffer()));
mkdirSync(target, { recursive: true });
let count = 0;
for (const entry of zip.getEntries()) {
  if (entry.isDirectory) continue;
  const out = join(target, entry.entryName);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, entry.getData());
  count += 1;
}
console.log(`assets: ${count} files written to public/assets`);
