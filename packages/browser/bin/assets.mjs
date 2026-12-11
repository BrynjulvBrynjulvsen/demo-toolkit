#!/usr/bin/env node
// Explicit asset synchronization. No install hooks and no application-specific paths.
import { readdir, readFile, writeFile, mkdir, lstat, realpath, copyFile, unlink } from 'node:fs/promises';
import { dirname, resolve, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const packageRoot = fileURLToPath(new URL('../', import.meta.url));
const source = resolve(packageRoot, 'dist');
const manifestName = '.demo-browser-assets.json';
const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const within = (parent, child) => child === parent || child.startsWith(parent + sep);
async function exists(path) { try { return await lstat(path); } catch (error) { if (error.code === 'ENOENT') return null; throw error; } }
async function files(directory, prefix = '') {
  const found = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const name = prefix + entry.name;
    if (entry.isSymbolicLink()) throw new Error(`Symlink rejected: ${name}`);
    if (entry.isDirectory()) found.push(...await files(resolve(directory, entry.name), name + '/'));
    else if (entry.isFile()) found.push(name);
    else throw new Error(`Unsupported file: ${name}`);
  }
  return found.sort();
}
async function noSymlinkAncestors(path) {
  let current = path;
  while (true) {
    if ((await exists(current))?.isSymbolicLink()) throw new Error(`Symlink rejected: ${current}`);
    const parent = dirname(current);
    if (parent === current) break;
    current = parent;
  }
}
async function run() {
  const [mode, destination, ...extra] = process.argv.slice(2);
  if (!['sync', 'check'].includes(mode) || !destination || extra.length) throw new Error('Usage: demo-browser-assets <sync|check> <dedicated-static-directory>');
  const target = resolve(destination);
  await noSymlinkAncestors(target);
  const canonicalPackage = await realpath(packageRoot);
  if (within(target, canonicalPackage) || within(canonicalPackage, target)) throw new Error('Destination must be outside the installed package');
  const pkg = JSON.parse(await readFile(resolve(packageRoot, 'package.json'), 'utf8'));
  const hashes = {};
  for (const file of await files(source)) hashes[file] = digest(await readFile(resolve(source, file)));
  const expected = { format: 1, package: pkg.name, version: pkg.version, files: hashes };
  const present = await exists(target);
  const actualFiles = present ? await files(target) : [];
  if (mode === 'check') {
    if (!present) throw new Error('Asset directory missing; run assets:sync');
    const manifest = JSON.parse(await readFile(resolve(target, manifestName), 'utf8'));
    if (JSON.stringify(manifest) !== JSON.stringify(expected)) throw new Error('Asset metadata differs from installed package');
    if (JSON.stringify(actualFiles) !== JSON.stringify([...Object.keys(hashes), manifestName].sort())) throw new Error('Asset file set differs from installed package');
    for (const [file, hash] of Object.entries(hashes)) {
      if (digest(await readFile(resolve(target, file))) !== hash) throw new Error(`Asset drift: ${file}`);
    }
    console.log(`Assets verified: ${pkg.name}@${pkg.version}`);
    return;
  }
  let previous = null;
  if (actualFiles.length) {
    if (!actualFiles.includes(manifestName)) throw new Error('Refusing nonempty directory without asset ownership metadata');
    previous = JSON.parse(await readFile(resolve(target, manifestName), 'utf8'));
    if (previous.format !== 1 || previous.package !== pkg.name || !previous.files || typeof previous.files !== 'object') throw new Error('Invalid asset ownership metadata');
    for (const name of Object.keys(previous.files)) {
      if (name === manifestName || name.includes('\\') || name.split('/').some(part => !part || part === '.' || part === '..') || name.startsWith('/')) throw new Error('Unsafe asset path in metadata');
    }
    for (const name of actualFiles) {
      if (name !== manifestName && !Object.hasOwn(previous.files, name)) throw new Error(`Unmanaged asset; move extensions outside this directory: ${name}`);
    }
  }
  await mkdir(target, { recursive: true });
  for (const file of Object.keys(hashes)) {
    await mkdir(dirname(resolve(target, file)), { recursive: true });
    await copyFile(resolve(source, file), resolve(target, file));
  }
  for (const file of Object.keys(previous?.files ?? {})) {
    if (!Object.hasOwn(hashes, file) && (await exists(resolve(target, file)))) await unlink(resolve(target, file));
  }
  await writeFile(resolve(target, manifestName), JSON.stringify(expected, null, 2) + '\n');
  console.log(`Assets synchronized: ${pkg.name}@${pkg.version}`);
}
run().catch(error => { console.error(error.message); process.exitCode = 1; });
