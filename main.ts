// Hands in the Kitty household budget site (Node 22, standard library only).
// Copies the static site in app/ and the screenshots in screenshots/ to the output folder, then writes
// dossier.json with the vendored make.fun library, which the judge reads.
//
// Run locally:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader's container the output folder is /output.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const appDir = join(root, 'app');
const shotsDir = join(root, 'screenshots');

// The scorer's caps: text size of the source outline, screenshots, and the app folder's size.
const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
};

if (!existsSync(join(appDir, 'index.html'))) {
  throw new Error('app/index.html is missing: the site must be a static folder with an index page.');
}

/** Fail early, with a clear message, on a screenshot the scorer would refuse. */
function checkScreenshots(dir: string): string[] {
  if (!existsSync(dir)) return [];
  const images = readdirSync(dir).filter((name) => /\.(png|jpe?g)$/i.test(name)).sort();
  if (images.length > CAPS.screenshots.max) {
    throw new Error(`screenshots/ holds ${images.length} images; at most ${CAPS.screenshots.max} are allowed.`);
  }
  for (const name of images) {
    const bytes = statSync(join(dir, name)).size;
    if (bytes > CAPS.screenshots.max_bytes) {
      throw new Error(`screenshots/${name} is ${bytes} bytes; the limit is ${CAPS.screenshots.max_bytes}.`);
    }
  }
  return images;
}

const shots = checkScreenshots(shotsDir);

mkdirSync(outDir, { recursive: true });
cpSync(appDir, join(outDir, 'app'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (shots.length) cpSync(shotsDir, join(outDir, 'screenshots'), { recursive: true });

writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, CAPS));
console.log(`Wrote ${join(outDir, 'dossier.json')} with ${shots.length} screenshot(s).`);
