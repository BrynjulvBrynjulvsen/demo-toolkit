plugins {
    kotlin("jvm") version "2.3.21"
    kotlin("plugin.spring") version "2.3.21"
    id("org.springframework.boot") version "4.1.1"
}

group = "__APPLICATION_PACKAGE__"
version = "0.1.0"

kotlin { jvmToolchain(21) }
repositories {
    exclusiveContent {
        forRepository { maven { url = uri("vendor/maven") } }
        filter { includeModule("no.brynjulvsen", "kafka-demo-backend") }
    }
    mavenCentral()
}
dependencies {
    implementation("no.brynjulvsen:kafka-demo-backend:0.1.0-dev.0")
}
tasks.bootJar { archiveFileName.set("demo.jar") }
// This is the compiled lesson's source, not a separately maintained slide snippet.
tasks.processResources {
    from("src/main/kotlin/__PACKAGE_PATH__/PartitionPolicy.kt") { into("lesson-source") }
}
