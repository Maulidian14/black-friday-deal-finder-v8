// DealHound entrypoint (Node 22, standard library only): hands the static
// deal-finder site in. It copies this repository's app/ and screenshots/
// into the output directory and writes output/dossier.json with the vendored
// make.fun dossier library, exactly as the scorer rebuilds it. The program
// reads nothing outside its own repository and writes the same bytes on
// every run, so the grader's two runs agree.
//
//   MAKEFUN_OUTPUT_DIR=out node main.ts   (outside the grader, /output inside)

import { copyFileSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(fromDir, toDir) {
  mkdirSync(toDir, { recursive: true });
  for (const name of readdirSync(fromDir).sort()) {
    const from = join(fromDir, name);
    const to = join(toDir, name);
    if (statSync(from).isDirectory()) copyTree(from, to);
    else copyFileSync(from, to);
  }
}

function countFiles(dir) {
  let n = 0;
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    n += statSync(p).isDirectory() ? countFiles(p) : 1;
  }
  return n;
}

mkdirSync(outDir, { recursive: true });
copyTree(join(repoRoot, 'app'), join(outDir, 'app'));
const shotsDir = join(repoRoot, 'screenshots');
if (existsSync(shotsDir)) copyTree(shotsDir, join(outDir, 'screenshots'));

// The gate refuses any count but 3 or 4 screenshots, so fail loudly here
// instead of handing in an entry the scorer would reject.
const shotNames = existsSync(join(outDir, 'screenshots')) ? readdirSync(join(outDir, 'screenshots')).sort() : [];
if (shotNames.length < 3 || shotNames.length > 4) {
  throw new Error(`DealHound: expected 3 or 4 screenshots, found ${shotNames.length}`);
}

// The scorer's caps, as the kit states them: the dossier text is capped at
// 160 KiB, at most 4 screenshots of 256 KiB each, app/ at most 993 files
// and 16 MiB. buildDossier refuses anything past those limits, so a bad
// hand-in fails here instead of silently reaching the judge.
const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

console.log(
  `DealHound: ${countFiles(join(outDir, 'app'))} app files, ${shotNames.length} screenshots (${shotNames.join(', ')}), dossier ${dossier.length} bytes -> ${outDir}`,
);
