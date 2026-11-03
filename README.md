# Arun Choudhry — Java + React Full-Stack Developer

Interactive portfolio built with React, Vite, and a liquid-glass visual theme. Its six distinct project demos connect to Spring Boot APIs backed by PostgreSQL, with email-verified accounts and persisted user workflows.

## Run the portfolio and demos

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite. The six project demos are available at `/projects/<project-name>/`. To run their database and APIs, follow [projects/README.md](projects/README.md).

## Project folders

| Demo | Folder | Spring Boot API |
| --- | --- | --- |
| ShopSphere | `projects/shopsphere` | `http://localhost:8081` |
| TaskFlow | `projects/taskflow` | `http://localhost:8082` |
| MediCare | `projects/medicare` | `http://localhost:8083` |
| LearnLoop | `projects/learnloop` | `http://localhost:8084` |
| DevPulse | `projects/devpulse` | `http://localhost:8085` |
| GreenBasket | `projects/greenbasket` | `http://localhost:8086` |

Each project README lists its persisted workflows and API endpoints. Catalogs are initialized in PostgreSQL; account-owned tasks, appointments, favorites, orders, tracked repositories, and lesson progress remain saved between restarts. Local verification emails can be opened in Mailpit at `http://localhost:8025`.

## About

- **Education:** B.Tech in Computer Science Engineering, 2024
- **CDAC:** Advanced Computing, Aug 2026 – Feb 2027
- **Phone:** 9926530505
- **Email:** [arun.choudhry.212@gmail.com](mailto:arun.choudhry.212@gmail.com)
- **GitHub:** [Abhishek-git-code](https://github.com/Abhishek-git-code)

## Build for hosting

```powershell
npm run build
```

Vite writes the portfolio and all six demo pages to `dist/`. Deploy that folder to a static host that serves the generated project paths.

The React build is the frontend only. A live full-stack deployment also needs PostgreSQL and the six Spring Boot API services; configure each API URL with its matching `VITE_<PROJECT>_API_URL` build variable.
