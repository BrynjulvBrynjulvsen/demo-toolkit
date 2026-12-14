import { initializeDeck } from '/toolkit/js/deck.js';
import { LiveClient } from '/toolkit/js/live-client.js';
import { mountSourceStatus } from '/toolkit/js/source-status.js';
import { mountCodeInspector } from '/toolkit/js/code-inspector.js';

const status = mountSourceStatus(document.querySelector('#source-status'));
const inspector = mountCodeInspector(document.querySelector('#source-code'));
const form = document.querySelector('#send');
const button = form.querySelector('button');
const ack = document.querySelector('#ack');
const records = document.querySelector('#records');
const stream = new LiveClient();
let transport = 'Connecting', connected = false, ready = false, busy = false, lastRecord = null, invalid = false;
const history = [];
function renderStatus() {
  const stale = lastRecord !== null && Date.now() - lastRecord.timestamp > 15000;
  status.update({ state: invalid ? 'error' : lastRecord === null ? 'unknown' : stale || !connected ? 'stale' : 'fresh',
    text: invalid ? 'Invalid observation; source evidence unavailable' : lastRecord === null ? 'No source evidence yet' :
      stale || !connected ? 'Last observed record is stale; current source state unknown' : 'Recent record observed; source health not inferred',
    sampledAt: lastRecord ? new Date(lastRecord.timestamp).toISOString() : null, transportText: transport });
  button.disabled = busy || !connected || !ready;
}
stream.addEventListener('status', ({ detail }) => {
  connected = detail.state === 'live'; transport = detail.text; renderStatus();
});
stream.addEventListener('observation', ({ detail }) => {
  if (detail.type !== 'record-consumed' || typeof detail.value !== 'string'
    || typeof detail.key !== 'string' || !Number.isInteger(detail.partition) || detail.partition < 0 || detail.partition > 2
    || !Number.isSafeInteger(detail.offset) || detail.offset < 0 || !Number.isSafeInteger(detail.timestamp)
    || !Number.isFinite(new Date(detail.timestamp).getTime())) {
    invalid = true; renderStatus(); return;
  }
  lastRecord = detail; invalid = false; history.unshift(detail); history.splice(20);
  records.replaceChildren(...history.map(record => {
    const item = document.createElement('li');
    item.textContent = `p${record.partition} / offset ${record.offset} · ${record.key}: ${record.value}`;
    return item;
  })); renderStatus();
});
form.addEventListener('submit', async event => {
  event.preventDefault(); if (button.disabled) return;
  busy = true; renderStatus(); ack.textContent = 'Waiting for broker acknowledgment…';
  try {
    const values = new FormData(form);
    const response = await fetch('/api/lesson/messages', { method:'POST',
      headers:{ 'Content-Type':'application/json', 'X-Demo-Action':'send' },
      body:JSON.stringify({ key:values.get('key'), value:values.get('value') }), signal:AbortSignal.timeout(15000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (data.topic !== 'partition-lesson' || !Number.isInteger(data.partition) || !Number.isSafeInteger(data.offset)) throw new Error('Malformed acknowledgment');
    ack.textContent = `Broker acknowledged partition ${data.partition}, offset ${data.offset}. Look for independent observation.`;
  } catch (error) { ack.textContent = `Acknowledgment unavailable (${error.message}); outcome may be unknown. Check observations before deciding whether to send again.`; }
  finally { busy = false; renderStatus(); }
});
async function checkReady() {
  try { const response = await fetch('/api/lesson/status', { signal:AbortSignal.timeout(2000) });
    ready = response.ok && (await response.json()).observerReady === true;
  } catch { ready = false; }
  renderStatus();
}
const deck = await initializeDeck();
document.querySelector('#source-code').addEventListener('toggle', () => deck.layout(), true);
stream.connectChannel({ path:'/ws/topics/partition-lesson', channel:'partition-lesson' });
await checkReady();
try {
  const response = await fetch('/api/lesson/source');
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  inspector.update({ title:'Inspect PartitionPolicy.kt', source:await response.text(), sourceLabel:'src/main/kotlin/__PACKAGE_PATH__/PartitionPolicy.kt (running build)', language:'kotlin' });
} catch { inspector.update({ title:'Source unavailable', source:'Reload after the application is ready. No substitute source is displayed.' }); }
const statusTimer = setInterval(renderStatus, 1000);
const readyTimer = setInterval(checkReady, 5000);
window.addEventListener('pagehide', () => { clearInterval(statusTimer); clearInterval(readyTimer); stream.disconnect(); status.dispose(); inspector.dispose(); }, { once:true });
