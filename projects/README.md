# Full-stack project suite

All six React demos call their matching Spring Boot API. Each backend has its own PostgreSQL schema, Flyway migrations, account store, and domain tables. New accounts are separate per project.

## Requirements

- **Docker route:** Node.js 20+ and Docker Desktop running with Linux containers.
- **Manual API route:** Java 17, Maven 3.9+, and PostgreSQL 16.

## Fast local setup with Docker

Start Docker Desktop first. Open PowerShell at the portfolio root (`C:\Users\Abhi\Documents\Codex\2026-10-31\cre`), then build and start PostgreSQL plus all six APIs:

```powershell
docker compose up --build -d
npm install
npm run dev
```

Open the Vite URL and register an account in each demo. Registration sends a verification message to the local Mailpit inbox at `http://localhost:8025`; open that message and click its verification link, then sign in. Messages stay in Mailpit and are not delivered to external mailboxes. To run only ShopSphere, use `docker compose up --build -d portfolio-postgres mailpit shopsphere-api`. Follow its logs with `docker compose logs -f shopsphere-api`.

The administrator account is bootstrapped from the ignored root `.env` file into each project database. Signing in as that administrator redirects to `/admin/`, where the dashboard summarizes all six apps, the users page lists account IDs and each user's project-specific data, and you can reset user passwords, edit ShopSphere products/prices, or manage MediCare appointments. Passwords are hashed and cannot be revealed. Normal users stay in the project they signed into. Keep `.env` private and do not commit it.

If PowerShell currently shows a path ending in `\cre\projects`, move to the portfolio root before running Compose:

```powershell
Set-Location ..
docker compose up --build -d
```

If `docker` is reported as “not recognized”, install and start [Docker Desktop for Windows](https://docs.docker.com/desktop/setup/install/windows-install/), then close and reopen PowerShell. Check that `docker --version` and `docker compose version` both work before running Compose. The Docker image supplies Java and Maven, so you do not need to install those separately for this route.

If Docker responds with a named-pipe or “cannot connect to the Docker API” error, the CLI is installed but the engine is not running yet. Open Docker Desktop from the Start menu and wait for it to show that the engine is running. Verify the connection with `docker info`; only then run `docker compose up --build -d`.

PostgreSQL listens on `localhost:5432`; APIs listen on ports `8081`–`8086`. On first startup, Flyway creates each project’s separate schema and tables. The included database credentials and token secret are for local development only.

## If a demo says it cannot reach its API

Run these commands from the portfolio root to rebuild the shared API image and inspect every service:

```powershell
docker compose up --build -d
docker compose ps -a
docker compose logs --tail=80
```

The PostgreSQL service should show `healthy`; all six API services should show `Up`. A failed API startup will include its exception in the logs.

## Run APIs locally

Install Java 17, Maven 3.9+, and PostgreSQL 16. If you prefer to run PostgreSQL and the local verification-email inbox in Docker, start them with:

```powershell
docker compose up -d portfolio-postgres mailpit
```

From the portfolio root:

```powershell
mvn -f projects/pom.xml clean install -DskipTests
```

The Maven reactor builds the shared authentication module and all six APIs. Then run a service, for example:

```powershell
mvn -f projects/pom.xml -pl shopsphere/backend spring-boot:run
```

Replace `shopsphere` with `taskflow`, `medicare`, `learnloop`, `devpulse`, or `greenbasket`. Use a separate terminal for each API you want to run.

## Run the portfolio and demos

In another terminal:

```powershell
npm install
npm run dev
```

Open the local Vite URL and visit `/projects/shopsphere/`, `/projects/taskflow/`, `/projects/medicare/`, `/projects/learnloop/`, `/projects/devpulse/`, or `/projects/greenbasket/`. Each app has **Sign in** and **Create an account** controls in its header. Passwords are BCrypt-hashed; API access uses short-lived signed bearer tokens. Task, appointment, order, favorite, repository, and learning-progress records are scoped to the signed-in account.

## Data and deployment

Product, doctor, course, and produce catalogs are seeded into PostgreSQL on first startup. User-generated records persist across service restarts. DevPulse fetches public repository metadata from GitHub when a user tracks or syncs a repository.

The six demo pages are included in the portfolio Vite build. For a deployed full-stack showcase, host PostgreSQL and each API, set a strong `JWT_SECRET`, configure `APP_ALLOWED_ORIGIN` and `APP_FRONTEND_ORIGIN`, set each `*_PUBLIC_API_ORIGIN`, and configure `MAIL_HOST`, `MAIL_PORT`, `MAIL_FROM`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_AUTH`, and `MAIL_STARTTLS` for a real SMTP provider. Set each matching `VITE_<PROJECT>_API_URL` build variable to its API origin. Do not use Mailpit for production delivery. See the individual project README files for endpoints and domain rules.
