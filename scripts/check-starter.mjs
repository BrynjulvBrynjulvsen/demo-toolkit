#!/usr/bin/env node
// Full acceptance: generate outside checkout, run real Docker Kafka, edit/rebuild, clean own stacks.
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { createServer } from 'node:net';
const toolkit = fileURLToPath(new URL('../', import.meta.url));
const repository = process.env.STARTER_BACKEND_REPOSITORY;
if (!repository) throw new Error('Set STARTER_BACKEND_REPOSITORY to the staged backend Maven repository');
const temporary = await mkdtemp(join(tmpdir(), 'starter-acceptance-'));
const project = join(temporary, 'demo');
const portProbe = createServer();
await new Promise(resolve => portProbe.listen(0, '127.0.0.1', resolve));
const port = portProbe.address().port;
await new Promise(resolve => portProbe.close(resolve));
const env = { ...process.env, DEMO_HTTP_PORT:String(port), STARTER_URL:`http://127.0.0.1:${port}` };
function run(command, args, cwd, extraEnv = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, env:{ ...env, ...extraEnv }, stdio:'inherit' });
    child.on('error', reject);
    child.on('exit', code => code === 0 ? resolve() : reject(new Error(`${command} exited ${code}`)));
  });
}
let generated = false;
try {
  await run('node', ['scripts/create-starter.mjs', '--name', 'starter-acceptance', '--destination', project,
    '--package', 'example.lesson', '--backend-repository', repository], toolkit);
  generated = true;
  await run('./demo', ['doctor'], project);
  await run('./demo', ['up'], project);
  await run('node', ['tests/starter-browser.mjs'], toolkit, { DEMO_EXPECTED_PARTITION:'2' });
  await run('./demo', ['down'], project); // Preserves the normal project's volume.
  const policy = join(project, 'src/main/kotlin/example/lesson/PartitionPolicy.kt');
  await writeFile(policy, (await readFile(policy, 'utf8')).replace('Math.floorMod(key.hashCode(), 3)', '0'));
  await run('./demo', ['up'], project);
  await run('node', ['tests/starter-browser.mjs'], toolkit, { DEMO_EXPECTED_PARTITION:'0' });
  await run('./demo', ['reset', '--delete-demo-data'], project);
  await run('./demo', ['verify'], project, { DEMO_EXPECTED_PARTITION:'0' });
  console.log('PASS generated starter: isolated build/runtime, source edit/rebuild, actual Kafka, fresh verify stack.');
} finally {
  if (generated) await run('./demo', ['reset', '--delete-demo-data'], project).catch(error => { console.error('Cleanup failed; retain project at', project); throw error; });
  await rm(temporary, { recursive:true, force:true });
}
