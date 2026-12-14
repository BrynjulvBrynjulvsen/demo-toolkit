# Demo toolkit

A shared foundation for interactive technical presentations grounded in real system behavior.
The authoring loop is: predict, run, observe, inspect the actual code, change one thing.

The first milestone delivers a standalone Spring/Kafka starter, a published browser
package, and adoption by Kafka lessons and Flink workshop. The browser package and standalone Spring/Kafka starter are implemented with local
staged dependencies; public release and existing-consumer adoption remain planned.

- [Project intent](INTENT.md) defines goals and ownership boundaries.
- [First milestone plan](docs/MILESTONE-1.md) defines implementation order and acceptance criteria.
- [Browser package](packages/browser/README.md) documents installation and API contracts.
- [Development and verification](docs/BROWSER-DEVELOPMENT.md) explains package checks.
- [Spring/Kafka starter](docs/SPRING-KAFKA-STARTER.md) explains generation, running and verification.
- [Current status](CONTEXT.md) records completed work, open decisions and verification.
- [Contributor instructions](AGENTS.md) guide future work.

The toolkit owns reusable browser behavior, starter scaffolding and authoring contracts.
Kafka backend capabilities remain in `kafka-demo`. Teaching content and runtime
integrations remain in the individual demo repositories. Released consumers must
build and run without sibling checkouts.
