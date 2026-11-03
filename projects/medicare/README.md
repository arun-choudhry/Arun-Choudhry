# MediCare+

Doctor directory and account-based appointment booking. The API validates future dates and supported time/mode values, prevents a doctor’s active slot from being double-booked, scopes appointments to the patient, and supports cancellation of requests.

- **Demo route:** `/projects/medicare/`
- **API:** Spring Boot / Java 17, port `8083`
- **Schema:** `medicare`

Start PostgreSQL and build the Maven reactor using [projects/README.md](../README.md), then run from the portfolio root:

```powershell
mvn -f projects/pom.xml -pl medicare/backend spring-boot:run
```

## API

- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/verification/resend`, `GET /api/auth/verify`, `GET /api/auth/me`
- `GET /api/doctors?specialty=` — public searchable directory
- `GET /api/appointments` — current patient’s appointments
- `POST /api/appointments` — `{ "doctorId": 1, "date": "2026-11-10", "time": "10:30 AM", "mode": "Video visit" }`
- `PATCH /api/appointments/{id}/cancel` — cancel an owned request
- `GET /api/admin/appointments`, `POST /api/admin/appointments`, `PATCH /api/admin/appointments/{id}/cancel` — administrator-only appointment management
