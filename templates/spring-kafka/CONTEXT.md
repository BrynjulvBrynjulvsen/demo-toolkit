# Current status

Generated from demo-toolkit's Spring/Kafka starter using local staged dependencies.
Generation checks package installation and static asset integrity. It does not claim
that this generated project's runtime has been verified. Run ./demo verify and record
the actual result here. Public release dependencies remain a future migration.

The default lesson sends to Math.floorMod(key.hashCode(), 3). Topic: partition-lesson,
three partitions. The source inspector is populated from the compiled policy
source at build time. No lesson records are produced on startup or navigation.
