package __APPLICATION_PACKAGE__

import io.bekk.kafkademo.core.KafkaObserverConfiguration
import org.springframework.boot.autoconfigure.SpringBootApplication
import org.springframework.boot.runApplication
import org.springframework.context.annotation.Import

@SpringBootApplication
@Import(KafkaObserverConfiguration::class)
class Application

fun main(args: Array<String>) { runApplication<Application>(*args) }
