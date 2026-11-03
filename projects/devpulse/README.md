# DevPulse

Account-scoped GitHub repository dashboard. The UI fetches public repository details and open issues/PRs from the GitHub API. The API validates repository links and stores tracked repos, refreshed stats, personal stars, and activity history in PostgreSQL.

- **Demo route:** `/projects/devpulse/`
- **API:** Spring Boot / Java 17, port `8085`
- **Schema:** `devpulse`

Start PostgreSQL and build the Maven reactor using [projects/README.md](../README.md), then run from the portfolio root:

```powershell
mvn -f projects/pom.xml -pl devpulse/backend spring-boot:run
```

## API

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/dashboard` — current account’s tracked repos, stars, and activity
- `POST /api/repositories` — save a validated public GitHub repo
- `PATCH /api/repositories/{id}/refresh` — persist refreshed metadata
- `PATCH /api/repositories/{id}/star` — save a personal star preference
- `DELETE /api/repositories/{id}` — untrack an owned repository
