// Makes an asset's card preview (assets/<slug>.webp, 900x600) from a marketing image.
//
//   node _tools/docs/card.mjs <source-image> <slug>
//   e.g. node _tools/docs/card.mjs C:/PahutyakV/Assets/Randomly/Marketing/Final/00_cover.png randomly
//
// The source should be 3:2 (the Asset Store cover, 1950x1300, is); other ratios are center-cropped.
// No image libraries are needed: headless Chrome scales the image on a canvas and encodes WebP.
// Set CHROME to the browser executable if it is not in the default location.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';

const WIDTH = 900;
const HEIGHT = 600;
const QUALITY = 0.86;

const [source, slug] = process.argv.slice(2);
if (!source || !slug) {
  console.error('Usage: node _tools/docs/card.mjs <source-image> <slug>');
  process.exit(1);
}
if (!fs.existsSync(source)) {
  console.error(`Source image not found: ${source}`);
  process.exit(1);
}

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const chrome = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
if (!fs.existsSync(chrome)) {
  console.error(`Chrome not found at ${chrome}. Set the CHROME environment variable.`);
  process.exit(1);
}

// The image is embedded as a data URL so the canvas is not tainted and can be exported.
const mime = path.extname(source).toLowerCase() === '.jpg' || path.extname(source).toLowerCase() === '.jpeg' ? 'image/jpeg' : 'image/png';
const dataUrl = `data:${mime};base64,${fs.readFileSync(source).toString('base64')}`;
const page = `<!DOCTYPE html><html><body><pre id="out"></pre><script>
const img = new Image();
img.onload = () => {
  const c = document.createElement('canvas');
  c.width = ${WIDTH}; c.height = ${HEIGHT};
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  const scale = Math.max(${WIDTH} / img.width, ${HEIGHT} / img.height);
  const w = img.width * scale, h = img.height * scale;
  ctx.drawImage(img, (${WIDTH} - w) / 2, (${HEIGHT} - h) / 2, w, h);
  document.getElementById('out').textContent = c.toDataURL('image/webp', ${QUALITY});
};
img.src = ${JSON.stringify(dataUrl)};
</script></body></html>`;

const tmp = path.join(os.tmpdir(), `card-${process.pid}.html`);
fs.writeFileSync(tmp, page);
try {
  const dom = execFileSync(chrome, ['--headless=new', '--disable-gpu', '--virtual-time-budget=10000', '--dump-dom', pathToFileURL(tmp).href],
    { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
  const m = /data:image\/webp;base64,([A-Za-z0-9+/=]+)/.exec(dom);
  if (!m) throw new Error('Chrome did not return a WebP image');
  const out = path.join(ROOT, 'assets', `${slug}.webp`);
  fs.writeFileSync(out, Buffer.from(m[1], 'base64'));
  console.log(`wrote ${path.relative(ROOT, out)} (${WIDTH}x${HEIGHT}, ${Math.round(fs.statSync(out).size / 1024)} KB)`);
} finally {
  fs.rmSync(tmp, { force: true });
}
