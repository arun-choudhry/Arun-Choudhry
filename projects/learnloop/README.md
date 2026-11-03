# LearnLoop

Course and lesson content is stored in PostgreSQL. Signed-in learners can save and undo lesson completion; the server validates the course and lesson number, enforces one progress row per learner/lesson, and returns progress for that account only.

- **Demo route:** `/projects/learnloop/`
- **API:** Spring Boot / Java 17, port `8084`
- **Schema:** `learnloop`

Start PostgreSQL and build the Maven reactor using [projects/README.md](../README.md), then run from the portfolio root:

```powershell
mvn -f projects/pom.xml -pl learnloop/backend spring-boot:run
```

## API

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/courses`, `GET /api/overview` — public catalog and course counts
- `GET /api/progress` — current learner’s completions
- `POST /api/progress` — `{ "courseId": "systems", "lessonNumber": 1 }`
- `DELETE /api/progress/{courseId}/{lessonNumber}` — undo a completion
