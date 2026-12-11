# Working on demo toolkit

Read README.md, INTENT.md, CONTEXT.md and docs/MILESTONE-1.md before making changes.
Keep current status in CONTEXT.md and update the plan when scope or shared contracts change.

Implementation is underway. Follow the work-package boundaries in the milestone plan.

Preserve predict, run, observe, inspect the actual code, change one thing. Keep
domain-specific teaching and execution code in its owning demo. Do not introduce
sibling checkout dependencies into a released consumer's normal build or runtime.

Navigation must not mutate the demonstrated system. Keep command outcomes separate
from observed effects, connection status separate from source freshness, and fixture
checks separate from real execution evidence. Never automatically retry mutations
without an implemented idempotency contract.

Read each target repository's instructions before cross-repository work. Preserve
existing uncommitted changes. Validate packed artifacts and generated projects outside
this checkout. Run real integration tests on explicitly isolated infrastructure;
never reset another project's data. For Flink execution claims, use actual Docker
JobManager and TaskManager execution with no embedded fallback.

Follow the milestone's proportional checks. Documentation-only edits need link,
consistency and diff checks, not cluster startup. Record only verification actually
performed. Keep account names, package scopes and publishing namespaces unresolved
until ownership is established; do not treat placeholders as real release coordinates.
