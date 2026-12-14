# First milestone implementation plan

Status: work package 1 implemented locally; work package 2 publication structure
and isolated staging checks implemented, 2026-12-11. Public release is explicitly
deferred. Work package 3 now has a standalone starter using copied staged artifacts;
existing-consumer adoption remains pending. See CONTEXT.md for verification.

Deliver one complete adoption path: a new author creates a standalone Spring/Kafka
demo, runs it with Docker Compose, observes a real interaction, inspects the code
and changes its behavior. Kafka lessons and Flink workshop consume the same
published browser package without requiring sibling sources.

## Scope and repository layout

The toolkit lives in demo-toolkit. Kafka backend libraries remain in kafka-demo;
application content and infrastructure remain with their demos.

Target layout (browser package, scripts and tests now exist):

```text
packages/browser/        Shared browser source and distributable assets
templates/spring-kafka/  Standalone starter source
scripts/                Starter generation and release verification
tests/                  Browser contracts and generated-project tests
docs/                   Authoring, installation and compatibility guidance
```

The first release includes one starter, one browser package, two consumer
integrations and a released Kafka backend dependency. It does not include a Python
starter, a general plugin engine, automatic template upgrades, a universal backend
protocol or a migration-demo redesign. Flink proves the browser package works with
a Python backend. Existing WebSocket and polling lifecycles remain intact.

## Work package 1 Browser distribution

Extract the generic presentation assets from kafka-demo into packages/browser:
Reveal assets and initialization, concept mounting and isolated dispatch, shared
CSS primitives and the generic WebSocket client. Preserve attribution and record
the source revision and license of extracted files.

Keep Kafka-specific HTTP clients and record interpretation outside the neutral
package. Place the lessons' Kafka adapter in kafka-lessons initially. Keep the
current appearance as a compatibility theme and provide a neutral starter theme.

Add two reusable UI components, validated in both consumers during work packages
4 and 5 before the API is frozen: source status with
freshness and a code inspector. Applications supply domain payload validation,
source timestamps, freshness rules and code content. Components must not infer
source health from a connected socket or execute inspected code.

Provisional package name: @<scope>/demo-browser. The actual scope is unresolved.
The distribution contains browser ES modules, CSS, pinned Reveal assets, licenses
and notices. Internal imports are relative so consumers can choose their URL prefix.
No runtime CDN or browser bundler is required.

Use the same asset installation contract in both consumers:

```sh
npm ci
npm run assets:sync
npm run assets:check
```

The browser package now provides the sync/check CLI; consumer script wiring remains
part of adoption. Sync copies only the pinned package's
distributable files into a dedicated static directory and records version/checksum
metadata. Check compares that directory with the locked package and fails on drift.
Generated runtime assets are committed; no install lifecycle hook silently rewrites
them. Local extensions live outside that directory. Dependency upgrades are explicit
changes to the package version, lockfile and generated assets together.

Acceptance: install the packed archive into an isolated test project; verify imports,
licenses, safe text rendering, theme compatibility, component lifecycle and that
the distributed file set contains no demo content or backend configuration.

## Work package 2 Kafka backend release

Local structure is implemented in kafka-demo for
`no.brynjulvsen:kafka-demo-backend:0.1.0-dev.0`, including binary/sources, publication
metadata and isolated Gradle/POM consumer checks. The namespace follows the owner's
brynjulvsen.no domain. Public release is deferred by request; the acceptance criteria
below remain the eventual release goal, not a claim that staging is public.

In kafka-demo, publish a versioned Kafka backend artifact and source artifact to a
public Maven repository accessible without consumer credentials. Confirm an
authorized namespace rather than assuming ownership of existing io.bekk coordinates.

Preserve explicit Gradle composite builds for core development. The normal starter
and lessons build must resolve the released backend without local Maven cache
artifacts or sibling checkouts. Update image build scripts that currently mount core.

Retain the old presentation module as a frozen compatibility surface for migration
demo during this milestone. New browser development belongs in demo-toolkit.
Document the temporary boundary; do not migrate migration-demo implicitly.

Acceptance: core tests pass, and an isolated consumer resolves the staged/released
backend and sources. Verify existing migration packaging remains usable if shared
build configuration changes. A published browser package alone does not satisfy
the standalone starter requirement.

## Work package 3 Standalone starter

The local-staging implementation lives in templates/spring-kafka with an explicit
artifact-copy generator and a real Docker/browser acceptance script. See
[the starter guide](SPRING-KAFKA-STARTER.md). Generated projects carry their own Maven
artifact copies and browser archive/lock/assets until public artifacts are available.
This interim mode is authorized for work package 3; final release acceptance still
requires public registry dependencies.

Create a minimal Spring/Kotlin Kafka partitioning lesson using the released backend
and browser package. Show explicit production, actual broker acknowledgment and
independent observer delivery. Include a prediction, inspection of actual source
and one small editable behavior. Keep the teaching code application-owned and
ensure the displayed code matches the executed example.

The generated project owns its broker, topic initialization, application and Compose
resources. Include a container build path, optional host development instructions,
README, INTENT, compact CONTEXT, AGENTS and a focused authoring recipe. Specify
tested platform prerequisites rather than implying unverified portability.

Provide a small generator accepting project name, destination and application
package. Reject invalid names and avoid overwriting an existing nonempty target.
Do not copy repository metadata, caches, local credentials or toolkit development paths.

Planned project commands:

| Command | Behavior |
| --- | --- |
| ./demo doctor | Read-only checks of prerequisites, ports and environment configuration |
| ./demo up | Build/start this demo and initialize its declared topics; no automatic lesson production |
| ./demo status | Report services and readiness without changing the experiment |
| ./demo verify | Run declared checks on a dedicated test stack |
| ./demo down | Stop this project's stack while preserving data |
| ./demo reset --delete-demo-data | Explicitly delete only this project's data |

Use project-scoped resources and configurable ports. Avoid globally named containers
and external shared networks. First-time downloads may require internet access;
presentation operation must use locally installed assets.

Acceptance: generate outside the toolkit checkout, build without sibling sources,
start the stack, send and observe a real Kafka record, inspect/change/rebuild the
example and stop/reset only its own environment. Test the tutorial as written.

## Work package 4 Kafka lessons adoption

Replace the presentation JAR dependency with the browser distribution installed in
a dedicated static asset namespace. Update imports and keep the Kafka adapter local.
Pin the released backend and remove sibling-core assumptions from normal setup and
image builds, retaining an explicit source-development override.

Adopt shared source-status and code-inspector components in one representative
lesson. Preserve existing deck appearance, experiment behavior, bounded observation
and the single deck-wide connection. Update package ownership checks to reflect
static packaged assets instead of requiring a presentation JAR.

Acceptance: backend/build tests, browser regressions, packaged asset checks and a
real isolated Kafka interaction pass. Navigation must not produce data, start
consumers or reconnect the stream. Document the exact integration evidence.

## Work package 5 Flink adoption

Replace the manually maintained core-commit snapshot with the same released browser
distribution and update imports and framework provenance. Preserve the Docker-only
participant path through committed static assets; Node is authoring/verification
tooling, not a participant runtime requirement.

Adopt source-status and code-inspector components in a representative checkpoint.
Keep Python, Nginx, canonical SQL files, fixture semantics, controller actions and
the standalone cluster unchanged in purpose. Preserve explicit polling, stopping
observation on navigation/errors, and no silent resume on return. Running sources
and jobs must retain their existing independent lifecycles.

Acceptance: Compose validation, the real smoke test on a fresh dedicated stack,
proportional fixture browser checks and a live checkpoint interaction pass. Jobs
must execute in the actual Docker TaskManagers. Never reset the main workshop to
obtain a test baseline. Update CONTEXT.md with actual results.

## Work package 6 Publication and clean installation

Test local packed browser artifacts and a staged backend release first. Validate
the starter and both integrations before publishing a browser release candidate.
Then test installation from the public registry in a clean environment, publish
0.1.0, pin the consumers and repeat clean-install checks against the final artifacts.
No final consumer may depend on a local tarball, source checkout or unpublished version.

Configure the npm release workflow with trusted publishing and provenance where
supported. Establish the repository identity, npm scope, Maven namespace and license
before public release. Inspect the package contents and notices before publication.

Include a getting-started tutorial, authoring contract, upgrade procedure and
compatibility record linking toolkit, backend and tested consumer versions/revisions.
The release must explain that the retained legacy presentation module is temporary.

## Verification matrix

| Target | Required check |
| --- | --- |
| Browser package | Test the packed distribution, imports, file set, safe rendering, freshness, inspector and lifecycle |
| Generated starter | Build in isolation, run real Kafka interaction, inspect/edit/rebuild, verify resource ownership |
| Kafka lessons | Backend/build checks, browser regressions, packaged assets and isolated real Kafka interaction |
| Flink workshop | Compose validation, dedicated real cluster smoke, browser fixtures and live checkpoint interaction |
| Both decks | Presentation and laptop layout checks; navigation has zero system mutations; prior observation semantics preserved |
| Published artifacts | Fresh install with no sibling checkouts, unpublished artifacts or consumer credentials |

Test failure, stale data and uncertain command outcomes. Do not automatically retry
mutations without implemented idempotency. Fixture results demonstrate UI behavior;
they do not establish Kafka/Flink execution. Connection, acknowledgment, consumption,
processing, commit and checkpoint claims require their own evidence.

## Completion criteria

- [ ] One browser package is publicly installable with pinned runtime assets and attribution.
- [ ] The Kafka backend is independently consumable as a released artifact.
- [x] A generated starter works from a single checkout using the documented commands (local staged artifacts; public-release acceptance pending).
- [x] The tutorial demonstrates real execution and an inspectable, editable code path.
- [ ] Kafka lessons and Flink consume the same published browser version.
- [ ] Both consumers exercise shared behavior as well as shared asset delivery.
- [ ] Consumer builds and runtimes require no sibling sources.
- [ ] Required checks pass with fixtures and live evidence reported separately.
- [ ] Existing demo data and unrelated runtimes are preserved.
- [ ] Documentation and current status reflect actual release and verification results.

## Implementation order and rollback

Start with work package 1. Work package 2 is required before completing the starter
and Kafka lessons migration. Both consumers must validate the component boundary
before freezing the first public browser API. Release candidate installation precedes
the final release; final published dependencies precede completion claims.

Keep each consumer migration independently reviewable. Preserve its previous pinned
assets/dependencies in Git so a failed integration can be reverted without changing
runtime data. This milestone does not require a runtime data migration.
