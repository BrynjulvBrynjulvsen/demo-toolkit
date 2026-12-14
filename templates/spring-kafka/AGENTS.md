# Working on this starter

Read README.md, INTENT.md, CONTEXT.md and AUTHORING.md. Keep the project standalone.
Use the checked-in local artifacts until released dependencies replace them; no sibling
checkout or Maven local dependency. Preserve predict/run/observe/inspect/change.
Never produce data from navigation or automatically retry commands. Keep source
inspection tied to the actual compiled file. Retain bounded live history and separate
connection, freshness, acknowledgment and observation labels.

Use ./demo verify for real execution checks; it owns a fresh dedicated Kafka stack.
Never reset another project's data. Browser fixtures do not establish Kafka execution.
Update CONTEXT.md only with checks actually performed and their limitations.
