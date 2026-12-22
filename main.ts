// The Night Archivist — hand-in program for the make.fun escape room bounty.
// The playable game lives in game/ as plain static files (index.html plus its
// ES modules, no library, no network). This program copies game/ and
// screenshots/ next to this file into the output directory and writes
// dossier.json there with the vendored make.fun library, which is what the
// judge reads. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the scorer enforces, passed so the dossier is built exactly the
// way the gate rebuilds it: 160 KiB of source text, at most 4 screenshots of
// 256 KiB each, and game/ within 993 entries / 48 MiB / 1000-byte paths.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(outDir, { recursive: true });
cpSync(join(here, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

const dossier = buildDossier(outDir, caps);
writeFileSync(join(outDir, 'dossier.json'), dossier);
console.log(`handed in: game/, screenshots/ and dossier.json (${dossier.length} bytes) -> ${outDir}`);
