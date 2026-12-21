const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const PUBLIC = path.join(ROOT, 'public');

const REQUIRED_PAGES = [
  'index.html',
  'ueber-mich/index.html',
  'deko-objekte/index.html',
  'einrichtung/index.html',
  'das-tv-projekt/index.html',
  'kontakt/index.html',
  '404.html',
];

let errors = 0;

// Enforce zero PHP files anywhere in the repository
function walkDir(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git' || entry.name === 'node_modules') continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkDir(fullPath);
    } else if (/\.php$/i.test(entry.name)) {
      console.error(`[FAIL] Forbidden PHP file found: ${path.relative(ROOT, fullPath)}`);
      errors++;
    }
  }
}
walkDir(ROOT);

for (const page of REQUIRED_PAGES) {
  const full = path.join(PUBLIC, page);
  if (!fs.existsSync(full)) {
    console.error(`[FAIL] Missing page: ${page}`);
    errors++;
    continue;
  }
  const html = fs.readFileSync(full, 'utf8');

  if (/<\?php/i.test(html)) {
    console.error(`[FAIL] ${page}: contains PHP tags`);
    errors++;
  }

  // Verify every /assets/... reference exists on disk
  const assetRegex = /["'(](\/assets\/[^"')\s?#,]+)/g;
  let match;
  while ((match = assetRegex.exec(html)) !== null) {
    const rel = match[1].replace(/^\//, '');
    const assetPath = path.join(PUBLIC, rel);
    if (!fs.existsSync(assetPath)) {
      console.error(`[FAIL] ${page}: missing asset ${match[1]}`);
      errors++;
    }
  }

  // Verify no leftover WordPress asset/domain URLs
  if (/https?:\/\/[^\s"'<>]*(moebelart-horn\.de|live-website\.com)/i.test(html)) {
    console.error(`[FAIL] ${page}: contains external moebelart-horn.de or live-website.com URL`);
    errors++;
  }
}

// Verify all CSS /assets/... references exist
const cssDir = path.join(PUBLIC, 'assets', 'css');
if (fs.existsSync(cssDir)) {
  for (const file of fs.readdirSync(cssDir)) {
    if (!file.endsWith('.css')) continue;
    const css = fs.readFileSync(path.join(cssDir, file), 'utf8');
    const urlRegex = /url\(\s*["']?(\/assets\/[^"')\s?#]+)/g;
    let match;
    while ((match = urlRegex.exec(css)) !== null) {
      const rel = match[1].replace(/^\//, '');
      const assetPath = path.join(PUBLIC, rel);
      if (!fs.existsSync(assetPath)) {
        console.error(`[FAIL] CSS ${file}: missing asset ${match[1]}`);
        errors++;
      }
    }
  }
}

if (errors > 0) {
  console.error(`\nVerification FAILED with ${errors} error(s).`);
  process.exit(1);
}

console.log(`Verification PASSED: all ${REQUIRED_PAGES.length} pages and local assets are intact.`);
