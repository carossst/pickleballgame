// Shared files between the Pickleball Rules Quiz and Word Traps.
//
// The two games run on the same engine. Some files are exactly the same in
// both. This repo (the quiz) holds the reference copy of those files, listed
// in shared-files.json with a fingerprint (sha256) of each.
//
//   npm run shared:sync
//     Updates the fingerprints after you changed a shared file here.
//
//   npm run shared:sync -- --to "../wordtraps-github"
//     Does the same, then copies the shared files and the list into the
//     Word Traps folder. It stops without copying anything if a shared file
//     was changed in Word Traps only; bring that change into the quiz first,
//     or add --force to overwrite it.
//
//   npm run shared:sync -- --check
//     Changes nothing. Fails if a shared file no longer matches the list.
//
// tests/shared-files.test.js runs the same check in each game, so a shared
// file changed on one side only turns the tests red.

import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const MANIFEST = 'shared-files.json';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function sha256(file) {
  return createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function readManifest(dir) {
  const file = path.join(dir, MANIFEST);
  if (!fs.existsSync(file)) return null;
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function parseArgs(argv) {
  const args = { to: '', check: false, force: false };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === '--check') args.check = true;
    else if (a === '--force') args.force = true;
    else if (a === '--to') args.to = argv[++i] || '';
    else if (a.startsWith('--to=')) args.to = a.slice(5);
    else {
      console.error(`Unknown option: ${a}`);
      process.exit(2);
    }
  }
  return args;
}

const args = parseArgs(process.argv.slice(2));
const manifest = readManifest(ROOT);
if (!manifest || !manifest.files) {
  console.error(`${MANIFEST} is missing or has no "files" list.`);
  process.exit(1);
}

const names = Object.keys(manifest.files).sort();
const current = {};
for (const name of names) {
  const file = path.join(ROOT, name);
  if (!fs.existsSync(file)) {
    console.error(`Shared file not found in this repo: ${name}`);
    process.exit(1);
  }
  current[name] = sha256(file);
}

if (args.check) {
  const stale = names.filter((n) => manifest.files[n] !== current[n]);
  if (stale.length) {
    console.error(
      `These shared files changed but ${MANIFEST} was not updated:\n` +
        stale.map((n) => `  - ${n}`).join('\n') +
        '\nRun: npm run shared:sync -- --to <Word Traps folder>'
    );
    process.exit(1);
  }
  console.log(`${names.length} shared files match ${MANIFEST}.`);
  process.exit(0);
}

const next = { ...manifest, files: current };
const json = `${JSON.stringify(next, null, 2)}\n`;

if (args.to) {
  const target = path.resolve(process.cwd(), args.to);
  if (!fs.existsSync(path.join(target, 'index.html'))) {
    console.error(`No game found in ${target} (index.html is missing).`);
    process.exit(1);
  }
  // A file changed in the other game only: its copy matches neither the
  // fingerprint that game last received nor the quiz's copy.
  const theirs = readManifest(target);
  const changedThere = names.filter((n) => {
    const file = path.join(target, n);
    if (!fs.existsSync(file)) return false;
    const h = sha256(file);
    const known = theirs && theirs.files ? theirs.files[n] : '';
    return h !== current[n] && h !== known;
  });
  if (changedThere.length && !args.force) {
    console.error(
      'These shared files were changed in the other game only:\n' +
        changedThere.map((n) => `  - ${n}`).join('\n') +
        '\nBring the change into the quiz first, or add --force to overwrite it.'
    );
    process.exit(1);
  }
  for (const name of names) {
    const dest = path.join(target, name);
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.copyFileSync(path.join(ROOT, name), dest);
  }
  fs.writeFileSync(path.join(target, MANIFEST), json);
  console.log(`Copied ${names.length} shared files to ${target}.`);
}

fs.writeFileSync(path.join(ROOT, MANIFEST), json);
console.log(`${MANIFEST} updated (${names.length} files).`);
