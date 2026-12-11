import { mkdtemp, mkdir, realpath, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
export async function packedProject() {
  const root = await realpath(await mkdtemp(join(tmpdir(), 'demo-browser-packed-')));
  const cache = join(root, 'npm-cache');
  const packageDir = fileURLToPath(new URL('../packages/browser', import.meta.url));
  const packed = JSON.parse(execFileSync('npm', ['pack', packageDir, '--pack-destination', root, '--json', '--cache', cache], { encoding: 'utf8' }))[0];
  const project = join(root, 'consumer');
  await mkdir(project);
  await writeFile(join(project, 'package.json'), JSON.stringify({ name: 'isolated-browser-consumer', private: true, type: 'module', dependencies: { 'demo-browser-local': `file:../${packed.filename}` }, scripts: { 'assets:sync': 'demo-browser-assets sync public/toolkit', 'assets:check': 'demo-browser-assets check public/toolkit' } }));
  execFileSync('npm', ['install', '--package-lock-only', '--ignore-scripts', '--offline', '--cache', cache], { cwd: project, stdio: 'pipe' });
  execFileSync('npm', ['ci', '--ignore-scripts', '--offline', '--cache', cache], { cwd: project, stdio: 'pipe' });
  const run = (script) => execFileSync('npm', ['run', script], { cwd: project, encoding: 'utf8', stdio: 'pipe' });
  run('assets:sync');
  return { root, project, packed, run, publicDir: join(project, 'public'), packageDir: join(project, 'node_modules/demo-browser-local') };
}
