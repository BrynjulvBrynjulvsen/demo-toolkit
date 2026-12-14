# Authoring a lesson

1. Write a prediction that can be disproved by one real interaction.
2. Keep the teaching behavior small and local: start with `partitionFor` in
   `src/main/kotlin/__PACKAGE_PATH__/PartitionPolicy.kt`. Do not hide it in a framework.
3. Keep commands behind explicit buttons. Acknowledgment is separate from observation.
   Show failures and uncertain outcomes; do not make automatic retries.
4. Render domain data as text and bound history. Supply freshness decisions to the
   shared status component. The current threshold describes the last record's age,
   not a health check for a quiet source.
5. Display the code actually built. The Gradle resource task copies the policy
   into the same JAR; rebuild and reload after editing. Never maintain a second snippet.
6. Check `./demo verify` on a fresh stack. Update its expected partition when changing
   the policy. Check the browser's send, navigation, source inspector and failure states.
7. Record tests and evidence in CONTEXT.md. Keep fixtures labeled and live observations
   distinct. Keep custom CSS/JS outside the generated toolkit assets.

To add a topic or capability, change project configuration explicitly and preserve
project-owned resources. New topics and observer membership are not slide actions.
