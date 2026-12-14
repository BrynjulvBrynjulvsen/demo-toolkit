package __APPLICATION_PACKAGE__

import io.bekk.kafkademo.core.ProducedMessage
import jakarta.validation.Valid
import jakarta.validation.constraints.Size
import org.apache.kafka.clients.producer.ProducerRecord
import org.springframework.core.io.ClassPathResource
import org.springframework.http.HttpStatus
import org.springframework.kafka.config.KafkaListenerEndpointRegistry
import org.springframework.kafka.core.KafkaTemplate
import org.springframework.web.bind.annotation.*
import org.springframework.web.server.ResponseStatusException
import java.util.concurrent.CompletableFuture

data class LessonMessage(
    @field:Size(min = 1, max = 128) val key: String,
    @field:Size(min = 1, max = 1024) val value: String,
)

@RestController
@RequestMapping("/api/lesson")
class LessonController(
    private val kafka: KafkaTemplate<String, String>,
    private val listeners: KafkaListenerEndpointRegistry,
) {
    @GetMapping("/status")
    fun status(): Map<String, Any> {
        val listener = listeners.getListenerContainer("demo-stream")
        return mapOf("observerReady" to (listener?.isRunning == true && !listener.assignedPartitions.isNullOrEmpty()))
    }

    @GetMapping("/source", produces = ["text/plain"])
    fun source(): String = ClassPathResource("lesson-source/PartitionPolicy.kt").inputStream.bufferedReader().use { it.readText() }

    @PostMapping("/messages", headers = ["X-Demo-Action=send"], consumes = ["application/json"])
    fun send(@Valid @RequestBody message: LessonMessage): CompletableFuture<ProducedMessage> {
        val partition = partitionFor(message.key)
        require(partition in 0..2) { "The lesson topic has partitions 0, 1 and 2" }
        // The browser's send action is the only production trigger. No automatic retry.
        return kafka.send(ProducerRecord("partition-lesson", partition, message.key, message.value))
            .handle { result, error ->
                if (error != null) throw ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE,
                    "Acknowledgment unavailable; the outcome may be unknown. Do not retry automatically.", error)
                result.recordMetadata.let { ProducedMessage(it.topic(), it.partition(), it.offset(), it.timestamp()) }
            }
    }
}
