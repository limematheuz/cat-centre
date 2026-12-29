import fs from "node:fs";
import path from "node:path";

const distDir = "dist";
const htmlFiles = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (entry.name.endsWith(".html")) htmlFiles.push(full);
  }
}

walk(distDir);

let failures = 0;
const publicPages = [];
const privatePages = [];

for (const file of htmlFiles.sort()) {
  const rel = path.relative(distDir, file);
  const html = fs.readFileSync(file, "utf8");
  const isPrivate = rel.startsWith("admin/") || rel.startsWith("portal/");

  if (isPrivate) {
    privatePages.push(rel);
    if (!html.includes('content="noindex, nofollow"')) {
      console.error(`FAIL [private noindex missing]: ${rel}`);
      failures++;
    }
    continue;
  }

  publicPages.push(rel);
  const titleMatch = html.match(/<title>(.*?)<\/title>/s);
  const title = titleMatch ? titleMatch[1].trim() : "";
  const descMatch = html.match(/<meta name="description" content="([^"]*)"/);
  const desc = descMatch ? descMatch[1].trim() : "";
  const h1Count = (html.match(/<h1[\s>]/g) || []).length;
  const canonicalOk = html.includes('<link rel="canonical"');
  const isHome = ["index.html", "es/index.html", "en/index.html", "fr/index.html"].includes(rel);
  const hasHreflang = html.includes('hreflang="ca-ES"') || html.includes('hreflang="es-ES"');
  const hreflangOk = isHome
    ? html.includes('hreflang="ca-ES"') && html.includes('hreflang="es-ES"')
    : !hasHreflang;

  // Check JSON-LD parseable
  const ldMatches = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)];
  let jsonLdOk = ldMatches.length === 1;
  for (const m of ldMatches) {
    try {
      const parsed = JSON.parse(m[1]);
      if (!Array.isArray(parsed["@graph"])) jsonLdOk = false;
    } catch {
      jsonLdOk = false;
    }
  }

  // Check img tags missing alt/width/height
  const imgTags = html.match(/<img\b[^>]*>/g) || [];
  let badImgs = 0;
  for (const tag of imgTags) {
    if (!/\balt=/.test(tag) || !/\bwidth=/.test(tag) || !/\bheight=/.test(tag)) {
      badImgs++;
    }
  }

  const issues = [];
  if (title.length < 35 || title.length > 75) issues.push(`title len=${title.length}`);
  if (desc.length < 100 || desc.length > 175) issues.push(`desc len=${desc.length}`);
  if (h1Count !== 1) issues.push(`h1Count=${h1Count}`);
  if (!canonicalOk) issues.push("missing canonical");
  if (!hreflangOk) issues.push(isHome ? "missing hreflang" : "unexpected homepage hreflang");
  if (!jsonLdOk) issues.push("invalid JSON-LD");
  if (badImgs > 0) issues.push(`badImgs=${badImgs}`);

  if (issues.length > 0) {
    console.error(`FAIL [${rel}]: ${issues.join(", ")}`);
    failures++;
  } else {
    console.log(`PASS [${rel}] title=${title.length} desc=${desc.length} imgs=${imgTags.length}`);
  }
}

// Check sitemap excludes /admin/ and /portal/
const sitemapPath = path.join(distDir, "sitemap-0.xml");
if (!fs.existsSync(sitemapPath)) {
  console.error("FAIL: sitemap-0.xml not found");
  failures++;
} else {
  const sm = fs.readFileSync(sitemapPath, "utf8");
  if (sm.includes("/admin/") || sm.includes("/portal/")) {
    console.error("FAIL: sitemap-0.xml includes private route /admin/ or /portal/");
    failures++;
  } else {
    console.log("PASS [sitemap-0.xml]: excludes /admin/ and /portal/");
  }
}

console.log(`\nSummary: ${publicPages.length} public pages, ${privatePages.length} private pages, ${failures} failures`);
if (failures > 0) process.exit(1);
