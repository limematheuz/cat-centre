import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const packDir = "/Users/matheus/Downloads/CAT-Figma-Vector-Pack-v3";
const manosDir = path.join(packDir, "Propuesta-1-manos");
const brandDir = "public/brand";
const imgDir = "public/images";

fs.mkdirSync(brandDir, { recursive: true });
fs.mkdirSync(imgDir, { recursive: true });

function cleanSvg(raw, stripFondo = false) {
  let s = raw;
  if (stripFondo) {
    s = s.replace(/<rect[^>]*id="Fondo"[^>]*\/>/gi, "");
    s = s.replace(/<rect[^>]*fill="#0D3B66"[^>]*\/>/i, "");
  }
  s = s.replace(/'Lato', 'Liberation Sans', sans-serif/g, "'Plus Jakarta Sans Variable', 'Plus Jakarta Sans', system-ui, sans-serif");
  return s;
}

async function run() {
  if (!fs.existsSync(manosDir)) {
    throw new Error(`Missing official vector pack at ${manosDir}`);
  }

  // Copy & clean official Propuesta 1 Manos Terapéuticas variants
  const copies = [
    ["cat-1-manos-barra-web-blanco.svg", "cat-barra-web-blanco.svg", true],
    ["cat-1-manos-barra-web-color-marca.svg", "cat-barra-web-color.svg", false],
    ["cat-1-manos-horizontal-blanco.svg", "cat-horizontal-blanco.svg", true],
    ["cat-1-manos-horizontal-color-marca.svg", "cat-horizontal-color.svg", false],
    ["cat-1-manos-sin-letras-isotipo-blanco.svg", "cat-isotipo-blanco.svg", true],
    ["cat-1-manos-sin-letras-isotipo-color-marca.svg", "cat-isotipo-color.svg", false],
    ["cat-1-manos-con-letras-blanco.svg", "cat-con-letras-blanco.svg", true],
    ["cat-1-manos-con-letras-color-marca.svg", "cat-con-letras-color.svg", false],
  ];

  for (const [src, dest, strip] of copies) {
    const raw = fs.readFileSync(path.join(manosDir, src), "utf8");
    fs.writeFileSync(path.join(brandDir, dest), cleanSvg(raw, strip), "utf8");
  }

  // Official favicon: solo isotipo SVG
  fs.copyFileSync(path.join(brandDir, "cat-isotipo-color.svg"), "public/favicon.svg");

  // Apple touch icon (180x180) from official redes-sociales-1080-blanco
  const socialDarkSvg = fs.readFileSync(path.join(manosDir, "cat-1-manos-redes-sociales-1080-blanco.svg"));
  await sharp(socialDarkSvg)
    .resize(180, 180)
    .png()
    .toFile("public/apple-touch-icon.png");

  // Optimize official uniforms polo photo
  const uniformSrc = path.join(packDir, "Gemini_Generated_Image_c2bc2d8343aef1e0.jpeg");
  if (fs.existsSync(uniformSrc)) {
    await sharp(uniformSrc)
      .resize({ width: 1200, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toFile(path.join(imgDir, "cat-uniformes-oficiales.webp"));
  }

  // Open Graph card (1200x630) matching Brandbook v3 Page 8
  const horizWhiteSvg = cleanSvg(
    fs.readFileSync(path.join(manosDir, "cat-1-manos-horizontal-blanco.svg"), "utf8"),
    true
  );
  const logoBuf = await sharp(Buffer.from(horizWhiteSvg))
    .resize({ width: 420 })
    .png()
    .toBuffer();

  const ogBase = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#0D3B66"/>
        <stop offset="58%" stop-color="#13466E"/>
        <stop offset="100%" stop-color="#0A5C6A"/>
      </linearGradient>
    </defs>
    <rect width="1200" height="630" fill="url(#bg)"/>
    <circle cx="1110" cy="120" r="240" fill="#00B4D8" opacity="0.14"/>
    <circle cx="960" cy="590" r="200" fill="#00A896" opacity="0.18"/>
    <text x="1136" y="102" font-family="system-ui, sans-serif" font-size="18" font-weight="700" fill="#E6F7F5" text-anchor="end" letter-spacing="1.4">TORROELLA DE MONTGRÍ</text>
    <rect x="64" y="218" width="540" height="38" rx="19" fill="#FFFFFF" fill-opacity="0.14"/>
    <text x="86" y="243" font-family="system-ui, sans-serif" font-size="15" font-weight="700" fill="#E6F7F5" letter-spacing="0.8">MÉS DE 20 ANYS MILLORANT LA SALUT DELS NOSTRES PACIENTS</text>
    <text x="64" y="330" font-family="system-ui, sans-serif" font-size="56" font-weight="800" fill="#FFFFFF" letter-spacing="-1.2">Fisioteràpia, Osteopatia i Salut Global</text>
    <text x="64" y="388" font-family="system-ui, sans-serif" font-size="22" fill="#CBE5F5">Osteopatia · Fisioteràpia · RPG · Podologia · Acupuntura · Hipopressius · PNIE</text>
    <line x1="64" y1="490" x2="1136" y2="490" stroke="#FFFFFF" stroke-opacity="0.18" stroke-width="1.5"/>
    <text x="64" y="546" font-family="system-ui, sans-serif" font-size="22" font-weight="700" fill="#FFFFFF">Tel. / WhatsApp: 638 47 32 39 · 972 75 70 63</text>
    <text x="1136" y="546" font-family="system-ui, sans-serif" font-size="22" font-weight="700" fill="#89E2D8" text-anchor="end">fisioterapiaosteopatia.cat</text>
  </svg>`);

  await sharp(ogBase)
    .composite([{ input: logoBuf, top: 56, left: 64 }])
    .png()
    .toFile("public/og-cat-centre.png");

  console.log("Brandbook v3 SVGs, favicon, apple-touch-icon, uniform photo, and OG card generated.");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
