import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
const base = process.env.DEMO_URL ?? 'http://localhost:18080';
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
async function ready() {
  for (let i = 0; i < 90; i++) {
    try { const response = await fetch(`${base}/api/lesson/status`, { signal: AbortSignal.timeout(2000) });
      if (response.ok && (await response.json()).observerReady) return;
    } catch { /* Read-only readiness retry; never retry a send. */ }
    await wait(1000);
  }
  throw new Error('Observer did not become ready within the readiness window');
}
await ready();
if (process.argv.includes('--ready-only')) { console.log('Observer assigned; no messages sent.'); process.exit(0); }
const source = await (await fetch(`${base}/api/lesson/source`)).text();
assert(source.includes('fun partitionFor(key: String)'));
const index = await (await fetch(base)).text();
assert(index.includes('Predict'));
const key = 'customer-42';
let hash = 0;
for (const char of key) hash = (31 * hash + char.charCodeAt(0)) | 0;
const expected = process.env.DEMO_EXPECTED_PARTITION === '' || process.env.DEMO_EXPECTED_PARTITION === undefined
  ? ((hash % 3) + 3) % 3 : Number(process.env.DEMO_EXPECTED_PARTITION);
assert(Number.isInteger(expected) && expected >= 0 && expected < 3);
const socket = new WebSocket(base.replace(/^http/, 'ws') + '/ws/topics/partition-lesson');
const records = [];
let subscribed = false;
socket.addEventListener('message', event => {
  const data = JSON.parse(event.data);
  if (data.type === 'subscribed') subscribed = true;
  if (data.type === 'record-consumed') records.push(data);
});
async function until(predicate, description) {
  for (let i = 0; i < 100; i++) { if (predicate()) return; await wait(100); }
  throw new Error(`Timed out: ${description}`);
}
try {
  await until(() => subscribed, 'WebSocket subscription');
  for (let n = 0; n < 2; n++) {
    const value = `verification-${randomUUID()}`;
    const response = await fetch(`${base}/api/lesson/messages`, { method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Demo-Action': 'send' },
      body: JSON.stringify({ key, value }), signal: AbortSignal.timeout(15000) });
    assert.equal(response.status, 200);
    const ack = await response.json();
    assert.equal(ack.partition, expected);
    await until(() => records.some(record => record.value === value && record.key === key
      && record.partition === ack.partition && record.offset === ack.offset), 'independent consumed record matching acknowledgment');
    console.log(`PASS acknowledged + independently observed partition=${ack.partition} offset=${ack.offset}`);
  }
  console.log('PASS real Kafka lesson; broker acknowledgment and observer delivery checked separately.');
} finally { socket.close(); }
