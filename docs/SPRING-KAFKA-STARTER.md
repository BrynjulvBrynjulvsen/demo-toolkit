# Spring/Kafka starter

The starter is a standalone project generated from `templates/spring-kafka`.
It demonstrates a small application-owned partition policy and keeps producer
acknowledgment separate from backend observer delivery. The inspector displays
source copied from the policy file that was compiled into the running JAR.

## Generate with local artifacts

Prerequisites for generation: Node 22+ with npm and an already staged Kafka backend.
The generator does not compile the backend or discover sibling checkouts.

In kafka-demo, prepare the local artifact when needed:

```sh
./gradlew :backend:publishBackendPublicationToStagingRepository
```

From demo-toolkit, pass that repository explicitly:

```sh
node scripts/create-starter.mjs \
  --name partition-demo \
  --destination /absolute/path/to/partition-demo \
  --package no.brynjulvsen.partitiondemo \
  --backend-repository /absolute/path/to/staging-repository
```

The destination must be absent or empty. Names and application packages are validated.
The generator copies an explicit template file list, four staged Maven artifacts,
and an npm-packed browser archive. It creates a lockfile, synchronizes browser assets,
records dependency hashes and removes generation caches. It does not copy toolkit
Git metadata, node_modules, local credentials or source-checkout paths. The generated
project can be moved to another machine before starting its Compose stack.

The local development versions are `no.brynjulvsen:kafka-demo-backend:0.1.0-dev.0`
and `demo-browser-local@0.1.0-dev.0`. This interim distribution carries copies of both;
it is not a public-registry installation. `DEPENDENCIES.json` identifies the copied
artifacts. Normal generated builds use neither `mavenLocal()` nor composite builds.
Public release adoption will replace the vendored Maven repository and local npm
archive with exact registry dependencies and regenerated locks/assets.

## Run and teach

Follow the generated README:

```sh
cd /absolute/path/to/partition-demo
./demo doctor
./demo up
```

Docker Compose and Bash are sufficient for the container path. Java/Gradle run in
the build image, and a Node verification container checks readiness without producing
data. Optional host JVM development uses the copied Gradle wrapper and an explicit
loopback Kafka port override. Wrapper provenance and license are included.

The normal project name includes the generated name and a hash of its absolute
checkout path, so separate checkouts do not share data by default. `verify` always
chooses a fresh project and a dynamically allocated HTTP port. All networks and
volumes are Compose-scoped; no global container names or external shared networks
are used. `down` preserves data; `reset --delete-demo-data` explicitly deletes only
that checkout's volume. Stop a checkout before moving it. Its project identity changes after a move;
retained volumes keep the old project name, which doctor prints for later cleanup.

The lesson uses one broker and a three-partition topic. For `customer-42`, the initial
explicit Java string-hash policy chooses partition 2. After changing `partitionFor`
to return 0, rebuild and reload; acknowledgment and independent observation must
both move to partition 0. This is an explicit policy, not Kafka's default partitioner.
There is no automatic send, application retry, or navigation-driven backend mutation.
The source-status threshold describes the last observed record's age, not the health
of an otherwise quiet source.

## Verification

```sh
npm test
STARTER_BACKEND_REPOSITORY=/absolute/path/to/staging-repository npm run test:starter
```

The first command includes generator fixtures; fake artifact bytes there verify
copying and paths, not backend execution. The second generates into a temporary
directory, builds/runs actual Docker Kafka, checks the browser against the live app,
edits the policy, rebuilds, verifies the changed source and behavior, then runs the
generated `./demo verify` on another fresh stack. Cleanup targets only its generated
projects. It uses the root Playwright dependency; install Chromium beforehand or set
`BROWSER_EXECUTABLE` to an existing supported browser. Screenshots go to test-results/.

For a separate explicit live UI check, set `STARTER_URL` and run
`node tests/starter-browser.mjs`. This sends records; use only a dedicated starter
verification stack. `DEMO_EXPECTED_PARTITION=0` checks the documented edited policy.

The starter is not a production Kafka deployment: it uses plaintext on a private
Compose network, replication factor one and a loopback-only presentation port.
Its first builds need internet for base images and public transitive dependencies.
Runtime browser assets are local. Image tags are specified but not yet digest-locked.
See CONTEXT.md for checks actually performed and portability limits.
