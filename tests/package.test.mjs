import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, writeFile, rm, symlink, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { packedProject } from '../scripts/packed-project.mjs';

test('packed archive is standalone, attributed, and explicitly synchronized with drift protection', async () => {
  const fixture = await packedProject();
  const { root, publicDir, packed, run, packageDir } = fixture;
  try {
    const paths = packed.files.map(file => file.path);
    assert(paths.includes('dist/vendor/reveal/LICENSE'));
    assert(paths.includes('dist/licenses/kafka-demo-APACHE-2.0.txt'));
    assert(paths.includes('dist/PROVENANCE.json'));
    assert(paths.every(path => /^(dist\/|bin\/|package.json$|README.md$)/.test(path)));
    assert(!paths.some(path => /kafka-client|application\.ya?ml|node_modules|\.test\./.test(path)));
    const provenance = JSON.parse(await readFile(join(packageDir, 'dist/PROVENANCE.json')));
    for (const file of provenance.files) {
      const bytes = await readFile(join(packageDir, 'dist', file.target));
      assert.equal(createHash('sha256').update(bytes).digest('hex'), file.sha256);
    }
    const { mountConcepts, dispatchConcepts } = await import(join(packageDir, 'dist/js/deck.js'));
    const calls = [];
    const concepts = mountConcepts([{ dataset: { concept: 'sample' } }], { sample: () => ({ enter: () => calls.push('enter') }) });
    dispatchConcepts(concepts, 'enter');
    assert.deepEqual(calls, ['enter']);
    const originalError = console.error;
    const failures = [];
    try {
      console.error = (...args) => failures.push(args);
      dispatchConcepts([{ enter() { throw new Error('fixture failure'); } }, ...concepts], 'enter');
    } finally { console.error = originalError; }
    assert.equal(failures.length, 1);
    assert.deepEqual(calls, ['enter', 'enter']);
    assert.throws(() => mountConcepts([{ dataset: { concept: 'missing' } }], {}), /Unknown concept/);
    run('assets:check');
    const css = join(publicDir, 'toolkit/css/theme.css');
    await writeFile(css, 'drift');
    assert.throws(() => run('assets:check'), /Asset drift/);
    run('assets:sync');
    run('assets:check');
    const extension = join(publicDir, 'toolkit/local.js');
    await writeFile(extension, 'application-owned');
    assert.throws(() => run('assets:sync'), /Unmanaged asset/);
    assert.throws(() => run('assets:check'), /file set/);
    await rm(extension);
    const manifestPath = join(publicDir, 'toolkit/.demo-browser-assets.json');
    const manifest = JSON.parse(await readFile(manifestPath));
    manifest.files['../escape'] = 'bad';
    await writeFile(manifestPath, JSON.stringify(manifest));
    assert.throws(() => run('assets:sync'), /Unsafe asset path/);
    delete manifest.files['../escape'];
    // Upgrade removes previously managed obsolete files, but keeps all current assets.
    manifest.files['obsolete.js'] = 'old';
    await writeFile(join(publicDir, 'toolkit/obsolete.js'), 'old');
    await writeFile(manifestPath, JSON.stringify(manifest));
    run('assets:sync');
    run('assets:check');
    await rm(css);
    await symlink(join(publicDir, 'toolkit/css/compatibility.css'), css);
    assert.throws(() => run('assets:sync'), /Symlink rejected/);
    const nonempty = join(root, 'unmanaged');
    await mkdir(nonempty);
    await writeFile(join(nonempty, 'keep'), 'keep');
    assert.throws(() => execFileSync('node', [join(packageDir, 'bin/assets.mjs'), 'sync', nonempty], { stdio: 'pipe' }), /nonempty directory/);
  } finally { await rm(root, { recursive: true, force: true }); }
});
