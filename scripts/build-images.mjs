// Builds optimized WebP assets from assets-src/ (and gallery-src/ when present).
// Run: npm run images
import sharp from "sharp";
import { mkdir, readdir, readFile, writeFile, access } from "node:fs/promises";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "..");
const src = path.join(root, "assets-src");
const out = path.join(root, "public", "assets");
await mkdir(out, { recursive: true });

// 1. Hero portrait cutout (transparent) at three widths
for (const w of [480, 800, 1100]) {
  await sharp(path.join(src, "hero-cutout.png"))
    .resize({ width: w })
    .webp({ quality: 82, alphaQuality: 90 })
    .toFile(path.join(out, `portrait-${w}.webp`));
}

// 2. SmartDoc session photos
for (const f of (await readdir(src)).filter((f) => f.startsWith("smartdoc-"))) {
  const base = f.replace(/\.\w+$/, "");
  for (const w of [800, 1600]) {
    await sharp(path.join(src, f))
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(path.join(out, `${base}-${w}.webp`));
  }
}

// 3. Social share image (1200x630)
const portrait = await sharp(path.join(src, "hero-cutout.png")).resize({ height: 600 }).toBuffer();
const svg = Buffer.from(`
<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <defs><radialGradient id="g" cx="75%" cy="45%" r="55%">
    <stop offset="0" stop-color="#7a0d14"/><stop offset="1" stop-color="#07070a"/></radialGradient></defs>
  <rect width="1200" height="630" fill="url(#g)"/>
  <text x="70" y="270" font-family="Arial Black, Arial" font-size="84" font-weight="900" fill="#F5F2EE">MD HASAN</text>
  <text x="70" y="360" font-family="Arial Black, Arial" font-size="84" font-weight="900" fill="#F5F2EE">MAHFUZ</text>
  <text x="74" y="420" font-family="Arial" font-size="28" letter-spacing="10" fill="#FF3038">THE SERIES</text>
  <text x="74" y="480" font-family="Arial" font-size="22" letter-spacing="4" fill="#B8B8C0">AI TRAINER · ENTREPRENEUR · AI CONSULTANT</text>
</svg>`);
await sharp(svg)
  .composite([{ input: portrait, left: 640, top: 30 }])
  .jpeg({ quality: 84 })
  .toFile(path.join(out, "og-image.jpg"));

// 4. Gallery (optional): put the server's /images folder into gallery-src/
const gallerySrc = path.join(root, "gallery-src");
const exists = await access(gallerySrc).then(() => true, () => false);
if (exists) {
  const gOut = path.join(root, "public", "gallery");
  await mkdir(gOut, { recursive: true });
  const items = JSON.parse(await readFile(path.join(root, "src/data/gallery.json"), "utf8"));
  const manifest = {};
  for (const item of items) {
    const file = path.join(gallerySrc, path.basename(item.src));
    if (!(await access(file).then(() => true, () => false))) continue;
    const slug = path.basename(item.src).replace(/\.[^.]+$/, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    try {
      const img = sharp(file, { failOn: "none" }).rotate();
      const meta = await img.metadata();
      await img.clone().resize({ width: 640, withoutEnlargement: true }).webp({ quality: 72 }).toFile(path.join(gOut, `${slug}-640.webp`));
      await img.clone().resize({ width: 1600, withoutEnlargement: true }).webp({ quality: 80 }).toFile(path.join(gOut, `${slug}-1600.webp`));
      manifest[item.src] = { thumb: `/gallery/${slug}-640.webp`, full: `/gallery/${slug}-1600.webp`, ratio: meta.width && meta.height ? +(meta.width / meta.height).toFixed(3) : 1.5 };
    } catch (e) {
      console.warn("skip", item.src, e.message);
    }
  }
  await writeFile(path.join(root, "src/data/gallery-manifest.json"), JSON.stringify(manifest, null, 1));
  console.log(`gallery: ${Object.keys(manifest).length}/${items.length} optimized`);
}
console.log("images built");
