import sharp from "sharp";
import fs from "node:fs";
import path from "node:path";

const rawDir = "tmp/raw-assets";
const imgDir = "public/images";
const brandDir = "public/brand";
fs.mkdirSync(imgDir, { recursive: true });
fs.mkdirSync(brandDir, { recursive: true });

async function optimize() {
  // Hero responsive WebP (from real equip photo)
  await sharp(path.join(rawDir, "equip.jpg"))
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(path.join(imgDir, "hero-equip-1600.webp"));

  await sharp(path.join(rawDir, "equip.jpg"))
    .resize({ width: 828, withoutEnlargement: true })
    .webp({ quality: 78 })
    .toFile(path.join(imgDir, "hero-equip-828.webp"));

  // Facility / Tech photo
  await sharp(path.join(rawDir, "tecnologia.jpg"))
    .resize({ width: 960, withoutEnlargement: true })
    .webp({ quality: 80 })
    .toFile(path.join(imgDir, "clinica-tecnologia.webp"));

  // Therapy photos (4:3 friendly crop/resize)
  const therapies = [
    ["osteopatia.jpg", "therapy-osteopatia.webp"],
    ["fisioterapia.jpg", "therapy-fisioterapia.webp"],
    ["rpg.jpg", "therapy-rpg.webp"],
    ["entrenador.jpg", "therapy-entrenador-personal.webp"],
    ["podologia.jpg", "therapy-podologia.webp"],
    ["acupuntura.jpg", "therapy-acupuntura.webp"],
    ["hipopressius.jpg", "therapy-hipopressius.webp"],
    ["pnie.jpg", "therapy-pnie.webp"],
    ["homeopatia.jpg", "therapy-homeopatia.webp"],
  ];

  for (const [src, dest] of therapies) {
    await sharp(path.join(rawDir, src))
      .resize({ width: 800, height: 560, fit: "cover", position: "center" })
      .webp({ quality: 78 })
      .toFile(path.join(imgDir, dest));
  }

  // Real logo converted to crisp WebP
  await sharp(path.join(rawDir, "logo.jpg"))
    .resize({ width: 420, withoutEnlargement: true })
    .webp({ quality: 90 })
    .toFile(path.join(brandDir, "logo-cat-original.webp"));

  // Apple touch icon (180x180)
  const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180" viewBox="0 0 180 180">
    <rect width="180" height="180" rx="40" fill="#0F2D3C"/>
    <path d="M90 36c-22 0-40 18-40 40 0 28 24 44 40 68 16-24 40-40 40-68 0-22-18-40-40-40z" fill="#2F91BF" opacity="0.28"/>
    <text x="90" y="102" font-family="system-ui, -apple-system, sans-serif" font-size="52" font-weight="800" fill="#FFFFFF" text-anchor="middle" letter-spacing="-2">CAT</text>
    <circle cx="90" cy="128" r="7" fill="#5BC0EB"/>
  </svg>`;
  await sharp(Buffer.from(iconSvg)).png().toFile("public/apple-touch-icon.png");

  // OG card (1200x630)
  const ogBg = await sharp(path.join(rawDir, "equip.jpg"))
    .resize({ width: 1200, height: 630, fit: "cover", position: "center" })
    .modulate({ brightness: 0.45 })
    .toBuffer();

  const ogOverlay = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#0F2D3C" stop-opacity="0.92"/>
        <stop offset="65%" stop-color="#0F2D3C" stop-opacity="0.58"/>
        <stop offset="100%" stop-color="#0F2D3C" stop-opacity="0.25"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#g)"/>
    <rect x="64" y="72" width="128" height="40" rx="20" fill="#2F91BF"/>
    <text x="128" y="98" font-family="system-ui, sans-serif" font-size="18" font-weight="700" fill="#FFFFFF" text-anchor="middle">+20 ANYS</text>
    <text x="64" y="210" font-family="system-ui, sans-serif" font-size="68" font-weight="800" fill="#FFFFFF" letter-spacing="-2">CAT Centre</text>
    <text x="64" y="274" font-family="system-ui, sans-serif" font-size="36" font-weight="600" fill="#BDE3F5">Fisioteràpia i Osteopatia</text>
    <text x="64" y="340" font-family="system-ui, sans-serif" font-size="25" fill="#E6F4FA">Torroella de Montgrí · Girona · Portal d'exercicis personalitzats</text>
    <text x="64" y="535" font-family="system-ui, sans-serif" font-size="24" font-weight="600" fill="#FFFFFF">C/ Roser, 18 · 972 75 70 63 · 638 47 32 39</text>
  </svg>`);

  await sharp(ogBg)
    .composite([{ input: ogOverlay, top: 0, left: 0 }])
    .png({ quality: 88 })
    .toFile("public/og-cat-centre.png");

  const stats = fs.readdirSync(imgDir).map((f) => {
    const kb = Math.round(fs.statSync(path.join(imgDir, f)).size / 1024);
    return `${f}: ${kb} KB`;
  });
  console.log("Optimized images:\n" + stats.join("\n"));
}

optimize().catch((err) => {
  console.error(err);
  process.exit(1);
});
