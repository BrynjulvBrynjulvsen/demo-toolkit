# Current status

Updated 2026-12-10.

Work package 1 is implemented as a local browser distribution in
[packages/browser](packages/browser/README.md). Publication, starter generation,
backend release and both consumer migrations remain pending. The components must
still be validated in actual consumer integrations before their API is frozen.

## Implemented

- Plain browser modules: extracted deck initialization/concept dispatch and generic
  observation WebSocket client; no Kafka HTTP adapter or backend configuration.
- Pinned Reveal 5.2.1 assets, unchanged compatibility theme, neutral theme and shared
  component CSS. Source revision, per-file hashes and original licenses are included.
- Source-status and code-inspector components with explicit update/dispose contracts.
  Applications own source validation, freshness assessment, polling and execution.
- Explicit asset sync/check CLI with version/hash metadata, drift detection and
  protection against unmanaged files and symlinks. Runtime assets can be committed.
- Isolated archive installation tests and browser fixtures, plus usage/development docs.

The local package is private `demo-browser-local@0.1.0-dev.0`, with UNLICENSED
metadata pending the owner's release license decision. Original Apache-2.0 and MIT
licenses are preserved and remain applicable to extracted assets. This development
name is not a claimed registry namespace. No publication or release workflow exists.

## Verification actually performed

On macOS with Node 26.12.1, npm 11.20.0 and Playwright 1.63.0 using installed Google
Chrome via BROWSER_EXECUTABLE:

- Locked root dependency installation: npm ci succeeded.
- npm test passed: archive installed into a temporary project outside the checkout,
  offline npm ci, provenance hashes, file boundaries, module imports, dispatch error
  isolation, sync/check, edited/missing/unmanaged files, obsolete managed file removal,
  unsafe metadata and symlink rejection.
- npm run test:browser passed against that separately packed/installed distribution:
  local Reveal imports, safe source rendering, independent source/transport labels,
  update/dispose behavior, envelope filtering, retry cancellation, old callback
  suppression and navigation without additional requests or mutations.
- Neutral and compatibility screenshots captured at 1440x900 and 1280x720; laptop
  screenshots visually inspected. Artifacts are ignored under test-results/.

These are browser contract fixtures, not consumer integration or Kafka/Flink execution
claims. No clusters were started or changed. Source kafka-demo was read only; its
existing presentation/build.gradle.kts modification remains untouched. The legacy
presentation JAR and Flink vendored assets remain intact.

## Next work and open decisions

Proceed with work package 2 (Kafka backend release), or establish release ownership
before packaging a public browser candidate. Consumer adoption in work packages 4
and 5 must exercise these UI components with real application lifecycles.

Open: repository hosting/release identity, authorized npm scope/name, Maven namespace
and public repository, and toolkit release license. These gate publication, not local
development. See [the milestone plan](docs/MILESTONE-1.md) and
[browser development guide](docs/BROWSER-DEVELOPMENT.md).
