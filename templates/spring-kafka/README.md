# __PROJECT_NAME__

A live Spring/Kotlin Kafka partitioning lesson. Predict, send one record, compare
broker acknowledgment with independent observer delivery, inspect the actual source,
then change one thing. This generated project runs without toolkit or backend source
checkouts. It carries local artifact copies because public releases are deferred.

## Start

Prerequisites: Docker with Compose v2 and Bash. Allow roughly 2 GB of free memory.
First-time image and dependency downloads need internet. No host Java, Gradle or
Node installation is required for the container path. Image tags and dependency
versions are specified; transitive/container updates are not fully digest-locked yet.

```sh
./demo doctor
./demo up
```

Open [the lesson](http://localhost:18080). If that port is taken, consistently set
`DEMO_HTTP_PORT=18089` for all commands (or save it in your shell environment).
The app and Kafka start independently of browser navigation. Starting the project
creates the topic and observer but produces no lesson records. The observer waits
for records even when no browser is connected. The UI enables Send after assignment
and a WebSocket subscription; socket connection alone is not source-health evidence.

## Predict, run, observe, inspect, change

1. Advance to “Predict, then send.” Predict whether two sends with `customer-42`
   will have the same partition. Send twice deliberately.
2. Compare each broker acknowledgment with an observed record's partition and offset.
   The record value helps correlate observations. These are distinct evidence sources;
   neither demonstrates external effects or exactly-once processing.
3. Advance to “Inspect and change” and open the source inspector. It shows the actual
   `PartitionPolicy.kt` packaged at build time, including `partitionFor`.
4. Edit `src/main/kotlin/__PACKAGE_PATH__/PartitionPolicy.kt`. Replace
   `Math.floorMod(key.hashCode(), 3)` with `0` in `partitionFor`.
5. Run `./demo up`, reload the page, inspect the new source, and send the same key
   again. Both acknowledgment and observation should now report partition 0.

This policy explicitly chooses a partition; it is not Kafka's default keyed producer
algorithm. Keep three topic partitions. The browser retains only its latest 20 live
observations and does not replay missed events. Failure or timeout means the command
outcome may be unknown: inspect observations before deciding to send again. No
application-level send retry occurs automatically.

## Verify and stop

```sh
./demo verify
# After the documented source edit:
DEMO_EXPECTED_PARTITION=0 ./demo verify
./demo status
./demo down
# Only when intentionally discarding this checkout's data:
./demo reset --delete-demo-data
```

Verify builds and starts a fresh, uniquely named stack, waits for observer assignment,
subscribes to the real WebSocket, then sends two records to the real Kafka broker.
It matches independently consumed records to their acknowledgments and checks the
expected partition. It always tears down only its test stack and test volume. Browser
presentation checks are separate from this command. `down` preserves normal data;
reset deletes only the deterministic project owned by this checkout's absolute path.
The project identity changes if you move this checkout. Stop it before moving;
retained volumes keep the old name. Record that name from doctor if retaining data.

## Host development (optional)

Install JDK 21, then run:

```sh
./demo infra
DEMO_ALLOWED_ORIGINS=http://localhost:8080,http://127.0.0.1:8080 \
  KAFKA_BOOTSTRAP_SERVERS=localhost:19092 ./gradlew bootRun
```

Open port 8080. If needed, set `DEMO_KAFKA_PORT` for infra and use the same port
in `KAFKA_BOOTSTRAP_SERVERS`. The host override exposes Kafka only on loopback. Stop
any container app first with `./demo down` to avoid running two observers in one group.

## Dependencies and authoring

`vendor/maven/` contains only the staged backend binary, sources, POM and Gradle
metadata. `vendor/demo-browser-local-0.1.0-dev.0.tgz` is the packed browser dependency.
`DEPENDENCIES.json` records their SHA-256 hashes. Keep these local artifacts and the
generated static assets in version control until public release adoption replaces them.
Never use `mavenLocal()` or a sibling composite build for the normal starter path.

For browser dependency updates, install Node 22+ and use:

```sh
npm ci
npm run assets:sync
npm run assets:check
```

Keep extensions outside `src/main/resources/static/toolkit/`. Ordinary JVM builds
and participants use the committed assets without Node. See [AUTHORING.md](AUTHORING.md)
for the change workflow and [INTENT.md](INTENT.md) for the teaching contract.
