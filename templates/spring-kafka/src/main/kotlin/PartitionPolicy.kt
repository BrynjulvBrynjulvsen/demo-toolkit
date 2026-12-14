package __APPLICATION_PACKAGE__

// Our explicit policy, not Kafka's default key partitioner.
// Predict the partition for the same key. Then change the expression to 0 and rebuild.
fun partitionFor(key: String): Int = Math.floorMod(key.hashCode(), 3)
