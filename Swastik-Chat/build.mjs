import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const ROOT = path.dirname(__filename);

function readDirFiles(relDir) {
  const fullDir = path.join(ROOT, relDir);
  if (!fs.existsSync(fullDir)) return [];
  return fs.readdirSync(fullDir).sort().map((name) => ({
    name,
    fullPath: path.join(fullDir, name)
  }));
}

function encodeAssets(relDir, mime) {
  const entries = {};
  for (const file of readDirFiles(relDir)) {
    const buf = fs.readFileSync(file.fullPath);
    entries[file.name] = `data:${mime};base64,${buf.toString('base64')}`;
  }
  return entries;
}

console.log('Reading index.html and styles/main.css...');
let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'styles', 'main.css'), 'utf8');

console.log('Encoding assets into Base64...');
const gifs = encodeAssets('assets/gifs', 'image/gif');
const images = encodeAssets('assets/images', 'image/png');
const sounds = encodeAssets('assets/sounds', 'audio/wav');
const icons = encodeAssets('assets/icons', 'image/png');

const iconDataUri = icons['swastik-icon.png'] || '';

// Inline stylesheet
html = html.replace(
  '<link rel="stylesheet" href="styles/main.css" />',
  `<style>\n${css}\n</style>`
);

// Inline favicon
if (iconDataUri) {
  html = html.replace(
    '<link rel="icon" type="image/png" href="assets/icons/swastik-icon.png" />',
    `<link rel="icon" type="image/png" href="${iconDataUri}" />`
  );
}

// Inject embedded assets cleanly before database scripts
const assetsPayload = JSON.stringify({ gifs, images, sounds, icons });
html = html.replace(
  /<script id="swastik-assets-loader">[\s\S]*?<\/script>/,
  `<script id="swastik-assets-loader">\nwindow.SWASTIK_ASSETS = ${assetsPayload};\n</script>`
);

// Inline all <script src="..."></script> tags
html = html.replace(/<script src="([^"]+)"><\/script>/g, (_, relSrc) => {
  const fullPath = path.join(ROOT, relSrc);
  if (!fs.existsSync(fullPath)) {
    throw new Error(`Missing script file referenced by index.html: ${relSrc}`);
  }
  const code = fs.readFileSync(fullPath, 'utf8');
  return `<script>\n${code}\n</script>`;
});

const outDir = path.join(ROOT, 'build');
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, 'final.html');
fs.writeFileSync(outPath, html, 'utf8');

const bytes = fs.statSync(outPath).size;
const mb = (bytes / (1024 * 1024)).toFixed(2);
console.log(`Built ${outPath} (${mb} MB, ${bytes} bytes)`);
