# Demo browser package

Local, private development package `demo-browser-local@0.1.0-dev.0`. This is not a
public registry name. Final scope and license decisions remain release prerequisites.
No Kafka client, application content or backend configuration is included.

The `dist/` directory is the source of truth: plain browser ES modules, CSS,
Reveal 5.2.1, provenance and license notices. No bundler, CDN or runtime Node process
is required. Node 22+ is required for asset authoring tools.

Install a packed archive with an exact dependency and commit the resulting lockfile.
For release adoption, replace the local archive with the final registry coordinates.
Configure the consumer's package scripts (choose its own static path):

```json
{
  "scripts": {
    "assets:sync": "demo-browser-assets sync public/toolkit",
    "assets:check": "demo-browser-assets check public/toolkit"
  }
}
```

Run `npm ci`, `npm run assets:sync`, then `npm run assets:check`. Commit the dedicated
asset directory, including `.demo-browser-assets.json`. The manifest identifies the
package, version and SHA-256 of each file. Check compares with the installed package,
not just the manifest. Sync refuses unmanaged files and symlinks; intentionally
replaces edited managed files and removes obsolete managed files during upgrades.
Keep local extensions elsewhere. No install hook mutates assets. Runtime-only users
can serve the committed files without installing Node.

Include Reveal CSS then **one** theme:

```html
<link rel="stylesheet" href="/toolkit/vendor/reveal/reveal.css">
<link rel="stylesheet" href="/toolkit/css/theme.css">
```

`theme.css` is neutral and includes component styles. To preserve the existing deck
appearance use `compatibility.css` plus `components.css` instead. The compatibility
CSS is byte-identical to kafka-demo's theme; its existing font names are preserved,
but fonts are not bundled and fallback fonts apply unless the consumer supplies them.

```js
import { initializeDeck, mountConcepts, dispatchConcepts } from '/toolkit/js/deck.js';
import { mountSourceStatus } from '/toolkit/js/source-status.js';
import { mountCodeInspector } from '/toolkit/js/code-inspector.js';

const status = mountSourceStatus(document.querySelector('#status'));
status.update({
  state: 'stale', // unknown | fresh | stale | error; application-assessed
  text: 'No recent source evidence',
  sampledAt: '2026-12-10T10:00:00Z', // source timestamp, not receipt time
  transportText: 'Observation socket connected'
});
const inspector = mountCodeInspector(document.querySelector('#code'), {
  title: 'Inspect SQL', source: actualSourceText,
  sourceLabel: 'solutions/totals.sql', language: 'sql'
});
```

Components append their own element without replacing unrelated host children.
`update()` replaces the displayed model (omitted fields revert to defaults).
Inspector updates preserve its open state. `dispose()` removes only its owned
node, is idempotent, and makes later updates harmless. No component owns timers,
requests, source validation or execution. Applications re-evaluate freshness when
time passes, observation stops or errors occur; a previous fresh label does not
expire automatically. Escape/keyboard/modal behavior remains application-owned;
the inspector uses native inline `details` and `summary`.

`mountConcepts(roots, registry, nameOf?)` mounts named application modules.
`dispatchConcepts(concepts, method, ...args)` logs individual handler errors and
continues dispatch. `initializeDeck(options)` initializes local Reveal with existing
defaults and caller overrides. Authors own navigation hooks and disposal; none of
these helpers starts a backend workload.

`LiveClient` is the extracted observation transport. `connectChannel({path, channel})`
opens a WebSocket; version-1 JSON envelopes use `topic` as the legacy channel key.
`subscribed` emits transport `status: live`; other matching envelopes emit
`observation`. The application must validate their payloads. Malformed JSON,
wrong envelope versions and wrong channels are ignored. On close it reconnects
with 1–15 second capped exponential delays and warns that observations may be missed.
It does not replay commands or recover missed events. Keep one client per deck;
navigation must not reconnect it. `disconnect()` cancels retry and ignores old
callbacks. Remove application event listeners when disposing the owning deck.

See `dist/NOTICE.txt` and `dist/PROVENANCE.json` for extraction and license details.
