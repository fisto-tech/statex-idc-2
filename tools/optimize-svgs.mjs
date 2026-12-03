import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';

const ROOT = process.cwd();
const SRC_DIR = path.join(ROOT, 'svg-image');
const OUT_DIR = path.join(ROOT, 'src', 'assets', 'pages');
const CACHE_FILE = path.join(ROOT, 'tools', '.svg-opt-cache.json');

const DATA_URI_RE = /data:image\/(png|jpeg|jpg);base64,([A-Za-z0-9+/=\s]+)/gi;

async function readCache() {
  try {
    return JSON.parse(await fs.readFile(CACHE_FILE, 'utf8'));
  } catch {
    return {};
  }
}

async function exists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function optimizeSvg(svgText) {
  const cleaned = svgText.replace(/[\u2028\u2029\u0085]/g, ' ');
  const matches = [...cleaned.matchAll(DATA_URI_RE)];
  if (!matches.length) return cleaned;

  let result = '';
  let lastIndex = 0;

  for (const m of matches) {
    result += cleaned.slice(lastIndex, m.index);
    const rawB64 = m[2].replace(/\s+/g, '');
    const inputBuf = Buffer.from(rawB64, 'base64');

    const webpBuf = await sharp(inputBuf)
      .rotate()
      .resize({
        width: 1200,
        height: 1700,
        fit: 'inside',
        withoutEnlargement: true,
      })
      .webp({ quality: 75, effort: 4 })
      .toBuffer();

    result += `data:image/webp;base64,${webpBuf.toString('base64')}`;
    lastIndex = m.index + m[0].length;
  }

  result += cleaned.slice(lastIndex);
  return result;
}

async function main() {
  if (!(await exists(SRC_DIR))) return;
  await fs.mkdir(OUT_DIR, { recursive: true });

  const cache = await readCache();
  const files = (await fs.readdir(SRC_DIR)).filter((f) =>
    f.toLowerCase().endsWith('.svg')
  );

  let updated = 0;
  for (const file of files) {
    const srcPath = path.join(SRC_DIR, file);
    const outPath = path.join(OUT_DIR, file);
    const raw = await fs.readFile(srcPath, 'utf8');
    const hash = crypto.createHash('sha256').update(raw).digest('hex');

    if (cache[file] === hash && (await exists(outPath))) {
      continue;
    }

    const optimized = await optimizeSvg(raw);
    await fs.writeFile(outPath, optimized, 'utf8');
    cache[file] = hash;
    updated++;

    const beforeKB = (Buffer.byteLength(raw, 'utf8') / 1024).toFixed(1);
    const afterKB = (Buffer.byteLength(optimized, 'utf8') / 1024).toFixed(1);
    console.log(`[optimize-svgs] ${file}: ${beforeKB} KB -> ${afterKB} KB`);
  }

  if (updated > 0) {
    await fs.writeFile(CACHE_FILE, JSON.stringify(cache, null, 2), 'utf8');
  }
}

main().catch((err) => {
  console.error('[optimize-svgs] Failed:', err);
  process.exit(1);
});

