// Downloads a curated set of static TTF fonts into public/fonts.
// Run once with: node scripts/fetch-fonts.mjs
import { mkdir, writeFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FONTS_DIR = path.resolve(__dirname, "..", "public", "fonts");
const BASE = "https://github.com/google/fonts/raw/main";

// file name -> path in the google/fonts repo
const FONTS = {
  "Poppins-Bold.ttf": "ofl/poppins/Poppins-Bold.ttf",
  "Poppins-Regular.ttf": "ofl/poppins/Poppins-Regular.ttf",
  "Poppins-Black.ttf": "ofl/poppins/Poppins-Black.ttf",
  "Montserrat-Bold.ttf": "ofl/montserrat/Montserrat%5Bwght%5D.ttf",
  "PlayfairDisplay-Bold.ttf": "ofl/playfairdisplay/PlayfairDisplay%5Bwght%5D.ttf",
  "Oswald-Bold.ttf": "ofl/oswald/Oswald%5Bwght%5D.ttf",
  "BebasNeue-Regular.ttf": "ofl/bebasneue/BebasNeue-Regular.ttf",
  "Inter-Bold.ttf": "ofl/inter/Inter%5Bopsz,wght%5D.ttf",
  "Inter-Regular.ttf": "ofl/inter/Inter%5Bopsz,wght%5D.ttf",
  "Anton-Regular.ttf": "ofl/anton/Anton-Regular.ttf",
};

await mkdir(FONTS_DIR, { recursive: true });

const exists = async (p) => {
  try {
    await stat(p);
    return true;
  } catch {
    return false;
  }
};

for (const [file, repoPath] of Object.entries(FONTS)) {
  const dest = path.join(FONTS_DIR, file);
  if (await exists(dest)) {
    console.log(`skip  ${file} (already present)`);
    continue;
  }
  const url = `${BASE}/${repoPath}`;
  process.stdout.write(`get   ${file} ... `);
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const buf = Buffer.from(await res.arrayBuffer());
    // sanity: TTF/OTF magic
    const magic = buf.subarray(0, 4).toString("hex");
    if (!["00010000", "4f54544f", "74727565"].includes(magic)) {
      throw new Error(`unexpected file header ${magic}`);
    }
    await writeFile(dest, buf);
    console.log(`ok (${Math.round(buf.length / 1024)} KB)`);
  } catch (e) {
    console.log(`FAILED: ${e.message}`);
  }
}

console.log("\nFonts ready in public/fonts");
