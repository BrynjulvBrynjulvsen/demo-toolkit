# Current status

Updated for work package 3.

Work package 1 is implemented as a local browser distribution in
[packages/browser](packages/browser/README.md). The standalone starter now uses locally staged dependencies. Public release
and both existing-consumer migrations remain pending. The components must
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

## Backend structure, 2026-12-11

Browser work was committed as b86d2d5. Work package 2 now has a local-only
publication in kafka-demo: no.brynjulvsen:kafka-demo-backend:0.1.0-dev.0. The owner
selected the domain-backed namespace and explicitly deferred pushing to Central.
Binary and sources include the existing Apache-2.0 license; POM and Gradle metadata
carry resolved dependency versions. The legacy composite coordinates remain intact.

Core tests passed (6). Two isolated consumers resolved staged binaries and sources
using a fresh Gradle home, one via Gradle metadata and one via Maven POM only.
Migration compatibility passed (9 tests, Boot JAR and package-ownership check).
No sibling sources or Maven local were needed by the staged consumers. No runtime
or cluster was changed. Backend work was committed in kafka-demo as 2d820dc; its pre-existing presentation
toolchain edit was excluded and remains untouched.

This completes local structuring, not the work package's public-release acceptance.
Signing, documentation artifacts, Central verification/publication and released
consumer adoption remain pending. The authoritative setup and commands live in
kafka-demo/docs/BACKEND-PUBLICATION.md.

## Standalone starter (work package 3)

Implemented templates/spring-kafka, scripts/create-starter.mjs and the
[starter guide](docs/SPRING-KAFKA-STARTER.md). The generator validates names/packages,
refuses nonempty targets, copies an explicit template allowlist, and includes staged
backend binary/sources/metadata plus a packed browser dependency. It creates a portable
npm lockfile, synchronized browser assets and a dependency checksum manifest. No
sibling source path or Maven local repository is used by the generated build/runtime.

Generated projects include Docker build/runtime/checker images, a private Compose
Kafka stack, a three-partition lesson, standard demo commands, authoring instructions
and an optional host JVM path. PartitionPolicy.kt is small, app-owned and copied
from the actual compiled source into the same JAR for inspection. The backend owns
observation; the UI separately shows broker acknowledgment and observer delivery.

Verification actually performed with macOS/Colima, Docker 28.3.3, Compose 2.32.4,
Node 26.12.1, Playwright 1.63.0 and installed Chrome:

- npm test passed: packed browser contracts and generator fixtures (invalid/reserved
  names, nonempty-target protection, empty targets, portable paths, artifact copying).
  Generator fake JAR bytes only test generation; they are not runtime evidence.
- npm run test:starter passed on the final template. It generated outside the checkout,
  validated Compose through doctor, built entirely from the generated context, and
  started actual Kafka/application/checker containers with no host runtime mounts.
- Live browser checks passed at partition 2, then edited the actual policy to 0,
  rebuilt and passed at partition 0. The inspector matched the running source exactly;
  navigation sent no commands and retained one connection. A separately injected lost
  response displayed unknown outcome without an automatic retry.
- Generated ./demo verify passed on a fresh dedicated stack after the source edit:
  two real sends were acknowledged and independently observed at partition 0, offsets
  0 and 1. Normal down retained its volume; explicit reset and verification cleanup
  removed only the generated projects' resources.
- Laptop/desktop screenshots were captured; the laptop observation and compact-policy
  views were visually inspected. Images are ignored under test-results/.

The local-staging starter acceptance is complete. The optional host JVM path is
documented but was not exercised. No Windows/native Linux-host portability claim
is made; containers were tested through Colima. Image tags are specified, not yet
digest-locked. First builds require public image/transitive-dependency downloads.
These limits and public-registry adoption remain visible in the starter guide.

## Next work and open decisions

Next are Kafka lessons and Flink adoption (work packages 4 and 5), using the same
shared UI contracts while preserving their domain lifecycles. Release and final
clean-install acceptance still require public artifacts.

Open: repository hosting/release identity, authorized npm scope/name and toolkit release license.
The backend namespace is no.brynjulvsen and intended public repository is Maven
Central; account verification and publication remain deferred. These gate publication, not local
development. See [the milestone plan](docs/MILESTONE-1.md) and
[browser development guide](docs/BROWSER-DEVELOPMENT.md).
