# Project intent

Make live technical demonstrations easier for other people to create, understand,
run and maintain. Reduce repeated implementation and agent context by providing
released dependencies, a working starter, clear contracts and focused examples.

Preserve predict → run → observe → inspect the actual code → change one thing.
The demonstrated code must remain small, visible and editable. Authors should not
need to understand a large framework to add a lesson.

## Ownership

| Repository | Responsibility |
| --- | --- |
| demo-toolkit | Technology-neutral browser package, starter templates, authoring contracts, shared verification tools |
| kafka-demo | Kafka-specific backend capabilities and temporary legacy presentation compatibility |
| kafka-lessons | Kafka teaching content, experiments, application configuration and runtime |
| flink-workshop | Flink teaching content, SQL, Python controller and standalone cluster |
| kafka-migration-demo | Migration narrative, views and specialized observation integration |

Keep the toolkit in its own repository so browser contracts, starter wiring and
documentation evolve together. Demos depend on released toolkit artifacts; the
toolkit runtime does not depend on demo checkouts. Sibling-source substitution is
an explicit development option, never the normal consumer path.

## Design boundaries

- Standardize presentation and interaction behavior while allowing Spring/Kotlin,
  Python and other backend implementations.
- Keep reusable presentation behavior separate from domain payloads and instrumentation.
- Navigation must not start jobs, produce data or change backend consumer membership.
- Distinguish command acknowledgment, observed effects, source freshness and browser delivery.
- Bound display history and transport buffers. Mark stale data and fixture evidence clearly.
- Keep runtime assets local. First-time dependency and image downloads are separate from offline presentation operation.
- Use the actual source files in code inspection and exercises wherever possible.
- Extract reusable behavior from demonstrated needs; keep one-off functionality in its demo.

The first milestone is specified in [the implementation plan](docs/MILESTONE-1.md).
A universal backend, arbitrary runtime plugin loading, a visual presentation editor
and a general infrastructure administration API are outside that milestone.
