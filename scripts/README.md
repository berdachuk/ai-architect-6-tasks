# Scripts

| Script | Purpose |
|--------|---------|
| [`full-build-and-e2e.sh`](full-build-and-e2e.sh) | Unix/Git Bash: `mvn clean verify` on `docu-rag-parent`, optional `docker compose down -v` before/after, prints E2E report paths. |
| [`full-build-and-e2e.ps1`](full-build-and-e2e.ps1) | Windows PowerShell: same as above. Use `-TeardownVolumes` for volume removal. |

Examples:

```bash
chmod +x scripts/full-build-and-e2e.sh   # once, on Linux/macOS/Git Bash
./scripts/full-build-and-e2e.sh --teardown-volumes
```

```powershell
.\scripts\full-build-and-e2e.ps1 -TeardownVolumes
```

Requires Docker running, JDK 21, Maven, and (for UI tests) Playwright Chromium installed in `docu-rag-e2e` as documented in `docu-rag-e2e/README.md`.

On **Windows CMD**, quote Maven defines: `mvn verify "-De2e.compose.down.removeVolumes=true"` (unquoted `-De2e...` can be parsed incorrectly).

### Reports and E2E diagnostics

- Surefire: `docu-rag-e2e/target/surefire-reports/`
- Cucumber HTML/XML: `docu-rag-e2e/build/cucumber-reports/`
- Compose / Docker: `docu-rag-e2e/target/docurag-e2e-compose.log`, `docurag-e2e-docker-info.log`, `docurag-e2e-compose-plugin-probe.log`
- App subprocess (fat JAR): `docu-rag-e2e/target/docurag-e2e-app.log`

The full-build scripts print a short summary (including tails of the logs above when present).
