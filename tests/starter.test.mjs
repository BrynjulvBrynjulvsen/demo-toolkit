import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, readFile, readdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
const generator = fileURLToPath(new URL('../scripts/create-starter.mjs', import.meta.url));

test('starter generator validates inputs, preserves existing data and emits self-contained project wiring', async () => {
  const temporary = await mkdtemp(join(tmpdir(), 'starter-generator-contract-'));
  const repository = join(temporary, 'staged');
  const destination = join(temporary, 'generated');
  const coordinates = 'no/brynjulvsen/kafka-demo-backend/0.1.0-dev.0';
  const base = join(repository, coordinates, 'kafka-demo-backend-0.1.0-dev.0');
  const args = ['--name', 'example-demo', '--destination', destination, '--package', 'example.lesson', '--backend-repository', repository];
  const generate = values => execFileSync('node', [generator, ...values], { encoding:'utf8', stdio:'pipe' });
  try {
    await mkdir(join(repository, coordinates), { recursive:true });
    // Artifact-copy fixtures only. Runtime acceptance uses actual staged JARs separately.
    for (const suffix of ['.jar', '-sources.jar', '.pom']) await writeFile(base + suffix, 'artifact-copy fixture');
    await writeFile(base + '.module', JSON.stringify({ component:{ group:'no.brynjulvsen', module:'kafka-demo-backend', version:'0.1.0-dev.0' } }));
    assert.throws(() => generate(args.map(value => value === 'example-demo' ? '../bad' : value)), /Project name/);
    assert.throws(() => generate(args.map(value => value === 'example.lesson' ? 'example.when' : value)), /Invalid or reserved/);
    await mkdir(destination);
    await writeFile(join(destination, 'keep.txt'), 'user-owned');
    assert.throws(() => generate(args), /absent or an empty/);
    assert.equal(await readFile(join(destination, 'keep.txt'), 'utf8'), 'user-owned');
    await rm(join(destination, 'keep.txt'));
    generate(args); // Empty destinations are supported too.
    assert((await readFile(join(destination, 'src/main/kotlin/example/lesson/LessonController.kt'), 'utf8')).startsWith('package example.lesson'));
    const manifest = JSON.parse(await readFile(join(destination, 'DEPENDENCIES.json')));
    assert.equal(Object.keys(manifest.sha256).length, 5);
    assert(!(await readdir(destination)).includes('node_modules'));
    const build = await readFile(join(destination, 'build.gradle.kts'), 'utf8');
    assert(build.includes('no.brynjulvsen:kafka-demo-backend:0.1.0-dev.0'));
    assert(!build.includes('mavenLocal'));
    const lock = await readFile(join(destination, 'package-lock.json'), 'utf8');
    assert(!lock.includes(temporary));
    assert(lock.includes('file:vendor/'));
    const compose = await readFile(join(destination, 'compose.yml'), 'utf8');
    assert(!compose.includes('container_name:'));
    assert(!compose.includes('external:'));
    assert.throws(() => generate(args), /absent or an empty/);
  } finally { await rm(temporary, { recursive:true, force:true }); }
});
