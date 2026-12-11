# Browser development

The browser distribution is plain source in `packages/browser/dist`. There is no
separate build output to drift. `bin/assets.mjs` is authoring tooling, not a browser
runtime dependency. The private local name is temporary; do not publish it.

```sh
npm ci
npm test
npx playwright install chromium
npm run test:browser
npm run pack:browser
```

Use Node 22 or newer. Tests install an actual npm archive into a temporary consumer
outside the checkout, create its lockfile, run offline `npm ci`, sync and check
assets. Tarballs are ignored. Tests need npm itself but package contract tests have
no registry dependency. Browser tests use the locked Playwright dev dependency.
An existing supported browser can be selected with `BROWSER_EXECUTABLE=/absolute/path`.

`npm test` checks distribution boundaries, provenance hashes, relative module imports,
asset drift, unmanaged files, metadata traversal, symlinks and obsolete-file removal.
`npm run test:browser` serves the installed distribution at `/toolkit/`, checks
Reveal initialization/navigation, source/transport separation, literal code rendering,
component disposal, observation filtering and disconnect/retry lifecycle. It captures
neutral and compatibility themes at desktop and laptop dimensions in `test-results/`.

These are browser contract fixtures. They do not prove integration into the two
consumer decks or Kafka/Flink execution. Both consumers must exercise the components
and preserve their own lifecycles in work packages 4 and 5 before API freeze.
The legacy presentation module and existing vendored Flink snapshot remain unchanged.

## Extraction and upgrades

The copied files and licenses are recorded in `dist/PROVENANCE.json` and `NOTICE.txt`.
The compatibility theme, deck helper and transport retain their existing behavior;
new UI components and the neutral theme are toolkit-owned. Kafka's HTTP adapter is
excluded and stays at its current source until lessons adoption moves it locally.

For an upstream vendor update, review the upstream file/license changes, copy only
intended assets, update version/revision/hashes in provenance, and run both suites.
For any edited extracted file, add a change notice and update provenance to distinguish
its upstream hash from the modified distribution hash. Preserve original notices.

Before release, choose the authorized scope and license, update private/name metadata
and consumer coordinates together, then validate a packed release candidate and public
registry installation as described in milestone work package 6. No account credentials
or publication workflow are introduced in this work package.
