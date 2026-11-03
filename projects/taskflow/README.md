# TaskFlow

Private Kanban boards persisted per account. Users can create and delete tasks, filter by priority, and move tasks through the `To do → In progress → Done → To do` workflow. The API checks ownership on every task operation and computes board metrics from saved tasks.

- **Demo route:** `/projects/taskflow/`
- **API:** Spring Boot / Java 17, port `8082`
- **Schema:** `taskflow`

Start PostgreSQL and build the Maven reactor using [projects/README.md](../README.md), then run from the portfolio root:

```powershell
mvn -f projects/pom.xml -pl taskflow/backend spring-boot:run
```

## API

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/tasks`, `GET /api/tasks/metrics`
- `POST /api/tasks` — create with title, project, priority, and due date
- `PATCH /api/tasks/{id}/status` — advance exactly one workflow stage
- `DELETE /api/tasks/{id}` — delete an owned task
