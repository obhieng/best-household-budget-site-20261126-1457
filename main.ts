// RumaBudget entry program — runs on Node 22, standard library only.
// Job: hand the finished site to the grader. It walks app/ and
// screenshots/ beside this file, mirrors them into the output directory,
// then asks the kit's frontend library to describe the result in
// dossier.json. Everything is deterministic: files are visited in sorted
// order, nothing carries a timestamp or a random value, so running the
// program twice over the same tree yields the same output bytes.

import { mkdir, readdir, readFile, writeFile, copyFile, stat } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const targetDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');

async function mirrorTree(sourceDir, destDir) {
  await mkdir(destDir, { recursive: true });
  const entries = await readdir(sourceDir, { withFileTypes: true });
  entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
  for (const entry of entries) {
    const from = join(sourceDir, entry.name);
    const to = join(destDir, entry.name);
    if (entry.isDirectory()) {
      await mirrorTree(from, to);
    } else if (entry.isFile()) {
      await copyFile(from, to);
    }
  }
}

async function treeExists(dir) {
  try {
    return (await stat(dir)).isDirectory();
  } catch {
    return false;
  }
}

async function main() {
  // Fail fast with a readable message when the site itself is missing,
  // instead of handing in an empty output directory.
  const entryPage = join(repoRoot, 'app', 'index.html');
  try {
    const info = await stat(entryPage);
    if (!info.isFile()) throw new Error('not a file');
  } catch {
    throw new Error(`site entry page missing: ${entryPage}`);
  }
  await mkdir(targetDir, { recursive: true });
  await mirrorTree(join(repoRoot, 'app'), join(targetDir, 'app'));
  const shotsDir = join(repoRoot, 'screenshots');
  if (await treeExists(shotsDir)) {
    await mirrorTree(shotsDir, join(targetDir, 'screenshots'));
  } else {
    await mkdir(join(targetDir, 'screenshots'), { recursive: true });
  }
  const dossier = buildDossier(targetDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  });
  await writeFile(join(targetDir, 'dossier.json'), dossier);
  const appFiles = await readdir(join(targetDir, 'app'));
  const shotFiles = await readdir(join(targetDir, 'screenshots'));
  console.log(
    `RumaBudget handed in: ${appFiles.length} app files, ` +
    `${shotFiles.length} screenshots, dossier.json written to ${targetDir}`,
  );
}

main().catch((err) => {
  console.error('RumaBudget hand-in failed:', err);
  process.exit(1);
});
