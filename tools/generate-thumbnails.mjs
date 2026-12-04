import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';
import sharp from 'sharp';

const ROOT = process.cwd();
const PAGES_DIR = path.join(ROOT, 'src', 'assets', 'pages');
const OUT_DIR = path.join(ROOT, 'public', 'thumbnails');
const THUMB_WIDTH = 240;

async function main() {
  await fs.mkdir(OUT_DIR, { recursive: true });
  const entries = await fs.readdir(PAGES_DIR, { withFileTypes: true });
  const svgs = entries.filter((e) => e.isFile() && e.name.toLowerCase().endsWith('.svg'));

  const toProcess = [];
  let skipped = 0;

  for (const entry of svgs) {
    const srcPath = path.join(PAGES_DIR, entry.name);
    const baseName = entry.name.replace(/\.svg$/i, '');
    const outPath = path.join(OUT_DIR, `${baseName}.webp`);

    const [srcStat, outStat] = await Promise.all([
      fs.stat(srcPath),
      fs.stat(outPath).catch(() => null),
    ]);
    if (outStat && outStat.size > 1000 && outStat.mtimeMs >= srcStat.mtimeMs) {
      skipped++;
    } else {
      toProcess.push({ name: entry.name, srcPath, outPath });
    }
  }

  if (toProcess.length === 0) {
    console.log(`[thumbnails] Generated 0, cached ${skipped} in public/thumbnails/`);
    return;
  }

  let browser;
  for (const opts of [{ channel: 'msedge' }, { channel: 'chrome' }, {}]) {
    try {
      browser = await chromium.launch(opts);
      break;
    } catch {
      // try next browser channel
    }
  }
  if (!browser) {
    console.warn('[thumbnails] No Chromium/Edge/Chrome browser available; skipping thumbnail generation.');
    return;
  }
  let generated = 0;

  try {
    const page = await browser.newPage({ viewport: { width: THUMB_WIDTH, height: 340 }, deviceScaleFactor: 2 });

    for (const item of toProcess) {
      try {
        const svgContent = await fs.readFile(item.srcPath, 'utf8');
        await page.setContent(
          `<!doctype html><html><head><style>html,body{margin:0;padding:0;background:transparent;}#p{width:${THUMB_WIDTH}px;}#p svg{width:100%;height:auto;display:block;}</style></head><body><div id="p">${svgContent}</div></body></html>`,
          { waitUntil: 'load' }
        );
        const container = page.locator('#p');
        const pngBuffer = await container.screenshot({ type: 'png', omitBackground: true });
        await sharp(pngBuffer)
          .resize({ width: THUMB_WIDTH })
          .webp({ quality: 80 })
          .toFile(item.outPath);
        generated++;
      } catch (err) {
        console.warn(`[thumbnails] Failed to rasterize ${item.name}:`, err.message);
      }
    }
  } finally {
    await browser.close();
  }

  console.log(`[thumbnails] Generated ${generated}, cached ${skipped} in public/thumbnails/`);
}

main();
