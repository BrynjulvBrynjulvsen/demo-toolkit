#!/usr/bin/env node
import { cp, lstat, mkdir, mkdtemp, readdir, readFile, realpath, rename, rm, rmdir, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const toolkit = fileURLToPath(new URL('../', import.meta.url));
const version = '0.1.0-dev.0';
const artifact = `no/brynjulvsen/kafka-demo-backend/${version}`;
const opts = {};
for (let i = 2; i < process.argv.length; i += 2) {
  const key = process.argv[i];
  if (!['--name', '--destination', '--package', '--backend-repository'].includes(key) || !process.argv[i + 1] || opts[key]) throw new Error('Usage: node scripts/create-starter.mjs --name NAME --destination PATH --package JAVA.PACKAGE --backend-repository STAGED_MAVEN_PATH');
  opts[key] = process.argv[i + 1];
}
const name = opts['--name'];
const applicationPackage = opts['--package'];
const keywords = new Set('abstract as assert boolean break byte case catch char class const continue default do double else enum extends false final finally float for fun goto if implements import in instanceof int interface is long native new null object package private protected public return short static strictfp super switch synchronized this throw throws transient true try typealias typeof val var void volatile when while'.split(' '));
if (!name || !/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/.test(name) || name.length > 40) throw new Error('Project name must be lowercase letters/digits with internal hyphens, at most 40 characters');
if (!applicationPackage || !/^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)+$/.test(applicationPackage)
  || applicationPackage.split('.').some(part => keywords.has(part))
  || 'io.bekk.kafkademo.core'.startsWith(applicationPackage + '.') || applicationPackage.startsWith('io.bekk.kafkademo.core')) throw new Error('Invalid or reserved application package');
if (!opts['--destination'] || !opts['--backend-repository']) throw new Error('Destination and staged backend repository are required');
const destination = resolve(opts['--destination']);
const repository = resolve(opts['--backend-repository']);
async function stat(path) { try { return await lstat(path); } catch (error) { if (error.code === 'ENOENT') return null; throw error; } }
const existing = await stat(destination);
if (existing && (!existing.isDirectory() || (await readdir(destination)).length)) throw new Error('Destination must be absent or an empty directory; nothing was overwritten');
async function files(directory, prefix = '') {
  const result = [];
  for (const entry of await readdir(directory, { withFileTypes:true })) {
    if (entry.isSymbolicLink()) throw new Error(`Symlink not permitted in input: ${prefix}${entry.name}`);
    if (entry.isDirectory()) result.push(...await files(join(directory, entry.name), prefix + entry.name + '/'));
    else if (entry.isFile()) result.push(prefix + entry.name);
    else throw new Error('Unsupported input file');
  }
  return result.sort();
}
// Read and validate dependencies before creating the destination.
const backendFiles = [];
for (const suffix of ['.jar', '-sources.jar', '.pom', '.module']) {
  const file = `kafka-demo-backend-${version}${suffix}`;
  const path = join(repository, artifact, file);
  if (!(await stat(path))?.isFile()) throw new Error(`Missing staged backend artifact: ${file}`);
  backendFiles.push([file, await readFile(path)]);
}
const metadata = JSON.parse(backendFiles.find(([name]) => name.endsWith('.module'))[1]);
if (metadata.component.group !== 'no.brynjulvsen' || metadata.component.module !== 'kafka-demo-backend' || metadata.component.version !== version) throw new Error('Backend coordinates do not match the starter');
await mkdir(dirname(destination), { recursive:true });
const staging = await realpath(await mkdtemp(join(dirname(destination), '.demo-starter-')));
try {
  const template = join(toolkit, 'templates/spring-kafka');
  const templateFiles = [
    '.dockerignore', '.gitignore', 'AGENTS.md', 'AUTHORING.md', 'CONTEXT.md', 'Dockerfile', 'Dockerfile.checker', 'INTENT.md', 'README.md',
    'build.gradle.kts', 'settings.gradle.kts', 'compose.yml', 'compose.host.yml', 'demo', 'gradlew', 'gradlew.bat',
    'gradle/WRAPPER-LICENSE', 'gradle/PROVENANCE.md', 'gradle/wrapper/gradle-wrapper.jar', 'gradle/wrapper/gradle-wrapper.properties',
    'scripts/verify.mjs', 'src/main/kotlin/Application.kt', 'src/main/kotlin/LessonController.kt', 'src/main/kotlin/PartitionPolicy.kt',
    'src/main/resources/application.yml', 'src/main/resources/static/index.html',
    'src/main/resources/static/lesson.js', 'src/main/resources/static/lesson.css'
  ];
  for (const file of templateFiles) {
    if (!(await lstat(join(template, file))).isFile()) throw new Error(`Template input must be a regular file: ${file}`);
    let target = file;
    if (file.startsWith('src/main/kotlin/')) target = file.replace('src/main/kotlin/', `src/main/kotlin/${applicationPackage.replaceAll('.', '/')}/`);
    const output = join(staging, target);
    await mkdir(dirname(output), { recursive:true });
    if (file.endsWith('.jar')) await cp(join(template, file), output);
    else {
      const text = (await readFile(join(template, file), 'utf8')).replaceAll('__PROJECT_NAME__', name).replaceAll('__APPLICATION_PACKAGE__', applicationPackage).replaceAll('__PACKAGE_PATH__', applicationPackage.replaceAll('.', '/'));
      await writeFile(output, text, { mode:(await lstat(join(template, file))).mode });
    }
  }
  await mkdir(join(staging, 'vendor/maven', artifact), { recursive:true });
  for (const [file, bytes] of backendFiles) await writeFile(join(staging, 'vendor/maven', artifact, file), bytes);
  const cache = join(staging, '.npm-cache');
  const packed = JSON.parse(execFileSync('npm', ['pack', join(toolkit, 'packages/browser'), '--pack-destination', join(staging, 'vendor'), '--json', '--cache', cache], { encoding:'utf8' }))[0];
  const pkg = { name, private:true, type:'module', scripts:{
    'assets:sync':'demo-browser-assets sync src/main/resources/static/toolkit',
    'assets:check':'demo-browser-assets check src/main/resources/static/toolkit'
  }, dependencies:{ 'demo-browser-local':`file:vendor/${packed.filename}` } };
  await writeFile(join(staging, 'package.json'), JSON.stringify(pkg, null, 2) + '\n');
  for (const args of [['install', '--package-lock-only', '--ignore-scripts', '--offline'], ['ci', '--ignore-scripts', '--offline']]) execFileSync('npm', [...args, '--cache', cache], { cwd:staging, stdio:'pipe' });
  for (const script of ['assets:sync', 'assets:check']) execFileSync('npm', ['run', script], { cwd:staging, stdio:'pipe' });
  await rm(join(staging, 'node_modules'), { recursive:true });
  await rm(cache, { recursive:true });
  const hashes = {};
  for (const file of await files(join(staging, 'vendor'))) hashes[`vendor/${file}`] = createHash('sha256').update(await readFile(join(staging, 'vendor', file))).digest('hex');
  await writeFile(join(staging, 'DEPENDENCIES.json'), JSON.stringify({ mode:'local-staging', backend:`no.brynjulvsen:kafka-demo-backend:${version}`, browser:`demo-browser-local@${version}`, sha256:hashes }, null, 2) + '\n');
  // Recheck after preparing artifacts; never replace user files or a newly populated directory.
  const current = await stat(destination);
  if (current) {
    if (!current.isDirectory() || (await readdir(destination)).length) throw new Error('Destination changed while generating; refusing overwrite');
    await rmdir(destination);
  }
  await rename(staging, destination);
  console.log(`Created ${destination}\nNext: cd ${destination} && ./demo doctor && ./demo up`);
} catch (error) {
  await rm(staging, { recursive:true, force:true });
  throw error;
}
