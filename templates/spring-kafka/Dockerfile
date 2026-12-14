FROM gradle:8.14.3-jdk21 AS build
USER root
WORKDIR /workspace
RUN chown gradle:gradle /workspace
COPY --chown=gradle:gradle settings.gradle.kts build.gradle.kts ./
COPY --chown=gradle:gradle vendor/maven ./vendor/maven
COPY --chown=gradle:gradle src ./src
USER gradle
RUN gradle --no-daemon bootJar

FROM eclipse-temurin:21-jre-jammy
WORKDIR /app
COPY --from=build /workspace/build/libs/demo.jar /app/demo.jar
USER 10001:10001
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "/app/demo.jar"]
