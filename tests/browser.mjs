import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile, writeFile, rm, mkdir } from 'node:fs/promises';
import { join, resolve, extname } from 'node:path';
import { chromium } from 'playwright';
import { packedProject } from '../scripts/packed-project.mjs';

const fixture = await packedProject();
let browser;
const server = createServer(async (req, res) => {
  try {
    const path = resolve(fixture.publicDir, '.' + new URL(req.url, 'http://localhost').pathname);
    if (!path.startsWith(fixture.publicDir + '/')) { res.writeHead(403).end(); return; }
    const content = await readFile(path);
    res.setHeader('Content-Type', ({ '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' })[extname(path)] ?? 'text/plain');
    res.end(content);
  } catch { res.writeHead(404).end(); }
});
try {
  await writeFile(join(fixture.publicDir, 'index.html'), `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Browser package contract fixture</title>
<link rel="stylesheet" href="/toolkit/vendor/reveal/reveal.css"><link id="theme" rel="stylesheet" href="/toolkit/css/theme.css"><link rel="stylesheet" href="/toolkit/css/components.css"></head>
<body><div class="reveal"><div class="slides"><section><h2>Package contract fixture</h2><div id="status"></div><div id="inspector"></div></section><section><h2>Navigation fixture</h2></section></div></div>
<script type="module">
import { initializeDeck, mountConcepts, dispatchConcepts } from '/toolkit/js/deck.js';
import { LiveClient } from '/toolkit/js/live-client.js';
import { mountSourceStatus } from '/toolkit/js/source-status.js';
import { mountCodeInspector } from '/toolkit/js/code-inspector.js';
window.api = { mountSourceStatus, mountCodeInspector, LiveClient, mountConcepts, dispatchConcepts };
window.statusView = mountSourceStatus(document.querySelector('#status'));
window.inspector = mountCodeInspector(document.querySelector('#inspector'), { title:'Inspect actual source', source:'SELECT * FROM orders;', sourceLabel:'Fixture only: example.sql', language:'sql' });
window.deck = await initializeDeck({ transition:'none' }); window.ready = true;
</script></body></html>`);
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  browser = await chromium.launch(process.env.BROWSER_EXECUTABLE ? { executablePath: process.env.BROWSER_EXECUTABLE } : {});
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const requests = [];
  page.on('request', request => requests.push({ url: request.url(), method: request.method() }));
  await page.goto(`http://127.0.0.1:${server.address().port}/index.html`);
  await page.waitForFunction(() => window.ready);
  await page.evaluate(() => {
    window.statusView.update({ state:'stale', text:'No recent source evidence', sampledAt:'2026-12-10T10:00:00Z', transportText:'Socket connected' });
    window.inspector.update({ title:'Inspect <script>', source:'<img src=x onerror="window.injected=true">', sourceLabel:'<b>actual.sql</b>' });
  });
  assert.equal(await page.locator('.demo-source-status').getAttribute('data-state'), 'stale');
  assert.equal(await page.locator('.demo-code-inspector img').count(), 0);
  assert.equal(await page.locator('.demo-code-inspector code').textContent(), '<img src=x onerror="window.injected=true">');
  await page.locator('summary').click();
  await page.evaluate(() => window.inspector.update({ source:'SELECT 1;', sourceLabel:'Fixture SQL' }));
  assert.equal(await page.locator('details').getAttribute('open'), '');
  // Both integrations can use the same UI contract with independent lifecycle/freshness decisions.
  for (const transportText of ['Kafka observation socket connected', 'Flink polling stopped']) {
    await page.evaluate(transportText => window.statusView.update({ state:'unknown', text:'No source evidence', transportText }), transportText);
    assert.equal(await page.locator('.demo-source-status').getAttribute('data-state'), 'unknown');
  }
  const beforeNavigation = requests.length;
  await page.evaluate(() => { window.deck.next(); window.deck.prev(); });
  assert.equal(requests.length, beforeNavigation);
  assert(!requests.some(request => request.method !== 'GET'));
  const transportResult = await page.evaluate(() => {
    const originalSocket = window.WebSocket;
    const originalSetTimeout = window.setTimeout;
    const originalClearTimeout = window.clearTimeout;
    const sockets = [], timers = new Map(), delays = [], observations = [], statuses = [];
    let timerId = 0;
    class Socket { constructor(url) { this.url = url; sockets.push(this); } close() { this.onclose?.({ code:1000 }); } }
    window.WebSocket = Socket;
    window.setTimeout = (fn, delay) => { delays.push(delay); timers.set(++timerId, fn); return timerId; };
    window.clearTimeout = id => timers.delete(id);
    try {
      const client = new window.api.LiveClient();
      client.addEventListener('observation', event => observations.push(event.detail));
      client.addEventListener('status', event => statuses.push(event.detail.state));
      client.connectChannel({ path:'/observations', channel:'sample' });
      const first = sockets[0];
      for (const data of ['invalid', JSON.stringify({ version:2, topic:'sample' }), JSON.stringify({ version:1, topic:'wrong' })]) first.onmessage({ data });
      first.onmessage({ data:JSON.stringify({ version:1, topic:'sample', type:'subscribed' }) });
      first.onmessage({ data:JSON.stringify({ version:1, topic:'sample', type:'record', value:1 }) });
      first.close();
      const retry = [...timers.values()][0];
      client.disconnect();
      first.onmessage({ data:JSON.stringify({ version:1, topic:'sample', type:'record', value:2 }) });
      retry(); // An already queued callback must not resurrect a disconnected stream.
      return { observations, statuses, sockets:sockets.length, timers:timers.size, delays };
    } finally { window.WebSocket = originalSocket; window.setTimeout = originalSetTimeout; window.clearTimeout = originalClearTimeout; }
  });
  assert.equal(transportResult.observations.length, 1);
  assert.deepEqual(transportResult.statuses, ['connecting', 'live', 'error']);
  assert.equal(transportResult.sockets, 1);
  assert.equal(transportResult.timers, 0);
  assert.deepEqual(transportResult.delays, [1000]);
  await mkdir('test-results', { recursive:true });
  for (const theme of ['theme', 'compatibility']) {
    await page.evaluate(theme => new Promise(resolve => { const link = document.querySelector('#theme'); const href = `/toolkit/css/${theme}.css`; if (link.getAttribute('href') === href) { resolve(); return; } link.onload = resolve; link.href = href; }), theme);
    for (const [width, height] of [[1440,900],[1280,720]]) {
      await page.setViewportSize({ width, height });
      await page.evaluate(() => window.deck.layout());
      const box = await page.locator('.demo-source-status').boundingBox();
      assert(box && box.x >= 0 && box.y >= 0 && box.x + box.width <= width && box.y + box.height <= height);
      await page.screenshot({ path:`test-results/${theme}-${width}.png` });
    }
  }
  await page.evaluate(() => {
    window.statusView.dispose(); window.statusView.dispose(); window.statusView.update({ state:'fresh' });
    window.inspector.dispose(); window.inspector.dispose(); window.inspector.update({ source:'late result' });
  });
  assert.equal(await page.locator('.demo-source-status, .demo-code-inspector').count(), 0);
  assert.deepEqual(errors, []);
  console.log('Packed browser contracts passed: safe rendering, lifecycle, transport, navigation and two-theme layouts. Fixtures only; no Kafka/Flink execution.');
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
  await rm(fixture.root, { recursive:true, force:true });
}
