# Football Tournament Management System 🏆⚽

[![My Skills](https://skillicons.dev/icons?i=java,spring,angular,ts,bootstrap,css,html,py,fastapi,docker,kafka,postgres,mongodb,git,github,githubactions,npm,postman,idea,vscode)](https://skillicons.dev)

A **full-stack, event-driven football management platform** built around Spring Boot microservices, an Angular 21 application and Python AI services. The system brings the day-to-day workflows of football clubs and tournament operations into one ecosystem: teams, players, managers, organizers, referees, matches, tournaments, training, injuries, stadiums and tickets.

The repository is organized into independently maintained backend services, actor-focused frontend workspaces, dedicated AI components, database initialization assets and a Docker-based local environment.

---

## 🌟 Why This Project?

✅ **Multi-actor Football Platform** - Dedicated workspaces for Admin, Builder, Team, Player, Manager, Organizer, Referee and Supporter roles.

✅ **Domain-oriented Microservices** - Separate Spring Boot services for the main football business capabilities.

✅ **Event-driven Workflows** - Apache Kafka connects match intelligence, player-rating, team-statistics and tournament-draw processes.

✅ **AI & Analytics** - Python services provide match-event enrichment, player-rating predictions, team/tournament statistics, platform analytics and structured-data explanations.

✅ **Secure Identity Management** - Keycloak-based authentication, JWT validation, role-aware access and a dedicated user-management service.

✅ **Polyglot Persistence** - PostgreSQL for relational data and identity projections; MongoDB for document-oriented domain data, event workflows and AI results.

✅ **Modern Angular Experience** - Angular 21 actor workspaces with shared components and centralized API configuration.

✅ **Containerized Local Environment** - Docker Compose provisions the shared infrastructure and containerized supporting services.

---

## 🧭 Architecture

The system follows a clear separation of responsibilities:

- **Angular** is the presentation layer. It communicates with backend APIs over HTTP and does not access databases or Kafka directly.
- **Spring Boot services** own and validate business records for their respective domains.
- **Spring Cloud Gateway** provides the browser-facing API entry point and validates Keycloak JWTs before routing requests.
- **Kafka** carries asynchronous domain events, requests and correlated results between services and Python workers.
- **Python services** calculate derived insights and proposals. They do not directly modify Java-owned business records.
- **PostgreSQL and MongoDB** provide persistence according to each service's data needs.

See the [complete system architecture](fta-diagrams/ARCHITECTURE.md) and the [AI/Kafka architecture](fta-ai/ARCHITECTURE.md) for topology diagrams, data ownership, event contracts and interaction details.

### Main repository structure

| Directory | Responsibility |
|---|---|
| `fta-ui/` | Angular 21 frontend and actor workspaces |
| `fta-backend/` | Spring Boot domain services, gateway, identity management and Spring Cloud infrastructure services |
| `fta-ai/` | FastAPI analytics, explainability, match agents and tournament agents |
| `fta-database/` | PostgreSQL and MongoDB initialization and seed data |
| `fta-environment/` | Docker Compose, Keycloak realm configuration and local infrastructure |
| `fta-diagrams/` | System architecture documentation |
| `.github/workflows/` | Backend, frontend, AI, Kafka and seed-data CI workflows |

### Actor workspaces

| Actor | Main responsibilities |
|---|---|
| **Admin** | Platform overview, analytics and identity administration |
| **Builder** | Football infrastructure and stadium-related management |
| **Team** | Team profile, squad, manager, performance and competition information |
| **Player** | Player profile, career, statistics, team, transfers, calendar, training, matches and injuries |
| **Manager** | Team and squad operations, player monitoring and team-related workflows |
| **Organizer** | Tournament setup, teams, referees, calendar and matches |
| **Referee** | Match assignments, matchday operations and official event recording |
| **Supporter** | Supporter-facing football information and ticket-related experiences |

---

## 🛠️ Tech Stack

### Backend

- **Language**: Java 21
- **Framework**: Spring Boot 3.4.x
- **Microservices**: Spring Cloud Gateway, Config Server and Netflix Eureka components
- **API Style**: REST / JSON
- **Security**: Spring Security, OAuth2 Resource Server, Keycloak and JWT
- **Messaging**: Apache Kafka with Spring Kafka
- **Persistence**: Spring Data MongoDB, Spring Data JPA and PostgreSQL
- **Database Migration**: Flyway
- **Build Tool**: Maven
- **Supporting Libraries**: Lombok, SpringDoc OpenAPI, JUnit and Mockito

### Frontend

- **Framework**: Angular 21
- **Language**: TypeScript
- **Styling**: Bootstrap 5 and custom CSS
- **Icons**: Bootstrap Icons
- **Reactive Programming**: RxJS
- **Authentication**: Keycloak integration with guarded, role-aware routes
- **Build Tool**: Angular CLI / npm

### AI & Data

- **Language**: Python 3.12
- **API Framework**: FastAPI
- **Machine Learning**: scikit-learn / Random Forest player-rating model
- **Messaging**: Kafka consumers and producers
- **Persistence**: MongoDB for AI workflow data and derived results
- **Testing**: pytest

### DevOps & Tooling

- **Containerization**: Docker
- **Orchestration**: Docker Compose
- **CI/CD**: GitHub Actions
- **Version Control**: Git and GitHub
- **API Testing**: Postman

---

## ⚽ Core Backend Services

The Java backend is split into domain-focused Spring Boot applications.

| Service | Responsibility | Default local port |
|---|---|---:|
| Builder | Builder and infrastructure operations | `8053` |
| Team | Team records and squad-related operations | `8054` |
| Player | Player profiles and career-related data | `8051` |
| Manager | Manager and team-management workflows | `8052` |
| Organizer | Tournament organization workflows | `8084` |
| Referee | Referee profiles, assignments and matchday operations | `8100` |
| Supporter | Supporter-facing operations | `8091` |
| Tournament | Tournament records and draw-result ownership | `8056` |
| Match | Matches, events and results | `8057` |
| Ticket | Ticket operations | `8058` |
| Stadium | Stadium records | `8059` |
| Training | Training schedules | `8040` |
| Injury | Player injury records | `8090` |
| User Management | Keycloak account projection and identity synchronization | `8110` |
| API Gateway | JWT-protected API entry point and service routing | `8080` |
| Config Server | Centralized Spring configuration | `8888` |
| Discovery Server | Eureka service discovery | `8761` |

The browser-facing service paths are centralized in `fta-ui/src/environments/service-urls.ts`. Gateway route definitions and downstream service origins are configured in `fta-backend/gateway/src/main/resources/application.yml` and can be overridden with environment variables.

---

## 🤖 Python AI & Analytics Services

Python services complement the Java domain services. The Java services remain authoritative for business data; Python components calculate or explain derived information.

| Service | Port | Purpose |
|---|---:|---|
| Platform Analytics | `8020` | Read-only aggregation of platform counts and entity data from service APIs |
| Structured Data Explainer | `8021` | Bounded, privacy-aware explanations of structured API responses |
| Match Event Agent | `8030` | Classifies and enriches confirmed match events |
| Player Rating Agent | `8031` | Aggregates player-match features and predicts ratings using a trained Random Forest model |
| Team Statistics Agent | `8032` | Calculates match-level and team performance statistics |
| Tournament Statistics Agent | `8033` | Produces read-only tournament, squad, budget and stadium insights |
| Tournament Draw Orchestrator | `8121` | Generates and validates tournament groups, fixtures and assignments |

### Kafka workflows

- **Match intelligence**: Match publishes confirmed events to `match.events.raw`; the event, player-rating and team-statistics agents consume the stream independently.
- **Enriched events**: The event agent publishes `match.events.enriched`.
- **Player ratings**: The player-rating agent publishes derived results to `player.ratings.calculated`.
- **Team performance**: The team-statistics agent publishes `match.statistics.calculated`.
- **Tournament draw**: Tournament publishes `tournament.draw.requests`; the draw orchestrator returns correlated results through `tournament.draw.completed`.
- **Identity synchronization**: User Management publishes versioned account changes to `identity.user-events`.

The event-driven workflows use message keys, request correlation, retry/DLQ handling and idempotency controls where implemented. See [AI service documentation](fta-ai/README.md) for topic contracts and delivery details.

---

## 🗄️ Data & Persistence

- **PostgreSQL** stores relational data and the User Management service's operational identity projection.
- **MongoDB** stores document-oriented domain data and AI workflow records.
- **Flyway** manages database migrations where configured.
- **Seed scripts** in `fta-database/` initialize local datasets and relationships.

The UI communicates with service APIs only. Python analytics services retrieve data through the owning services' HTTP APIs rather than querying their databases directly.

---

## 📦 Installation

### Prerequisites

Before starting, install:

- [Java JDK 21](https://adoptium.net/temurin/releases/)
- [Maven 3.9+](https://maven.apache.org/install.html)
- [Node.js 22](https://nodejs.org/)
- [Python 3.12](https://www.python.org/downloads/) (for running AI services outside Docker)
- [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- [Git](https://git-scm.com/downloads)

### 1. Clone the repository

```bash
git clone https://github.com/kerfaiyass54/football-tournament-management.git
cd football-tournament-management
```

### 2. Start the shared environment

The Compose file is located in `fta-environment/`. From the repository root:

```bash
docker compose -f fta-environment/docker-compose.yml up -d --build
```

This environment includes the local PostgreSQL and MongoDB databases, Keycloak, Kafka, the API Gateway, User Management and the containerized Python services.

Check container status and logs:

```bash
docker compose -f fta-environment/docker-compose.yml ps
docker compose -f fta-environment/docker-compose.yml logs -f
```

### 3. Build and run Java domain services

Each domain service is an independent Maven application. For example:

```bash
mvn -f fta-backend/player/pom.xml clean package
mvn -f fta-backend/player/pom.xml spring-boot:run
```

Repeat with the required service directory (for example `team`, `manager`, `organizer`, `referee`, `match`, `tournament`, `stadium`, `ticket`, `Train` or `injury`). The API Gateway routes requests to the configured service origins, so start the domain services required by the screens you want to use.

Optional Spring Cloud infrastructure applications are available under `fta-backend/config-server` and `fta-backend/discover-server`.

### 4. Run the Angular application

```bash
cd fta-ui
npm ci
npm start
```

Open [http://localhost:4200](http://localhost:4200).

### 5. Run a Python service locally (optional)

For example, to run Platform Analytics outside Docker:

```bash
cd fta-ai/platform_analytics
python -m venv .venv
```

Activate the virtual environment:

```bash
# Windows PowerShell
.venv\Scripts\Activate.ps1

# macOS / Linux
source .venv/bin/activate
```

Install dependencies and start the API:

```bash
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8020
```

Each Python service has its own README with its environment variables, API endpoints and run instructions.

---

## 🌐 Local Development Endpoints

| Component | URL |
|---|---|
| Angular application | [http://localhost:4200](http://localhost:4200) |
| Spring Cloud Gateway | [http://localhost:8080](http://localhost:8080) |
| Keycloak Admin Console | [http://localhost:7080](http://localhost:7080) |
| PostgreSQL | `localhost:5433` |
| pgAdmin | [http://localhost:5050](http://localhost:5050) |
| MongoDB | `localhost:27018` |
| Mongo Express | [http://localhost:8081](http://localhost:8081) |
| Kafka (host access) | `localhost:9092` |
| Platform Analytics | [http://localhost:8020](http://localhost:8020) |
| Structured Data Explainer | [http://localhost:8021](http://localhost:8021) |
| Tournament Statistics | [http://localhost:8033](http://localhost:8033) |

The Java domain services and remaining AI workers use the ports listed in the service tables above. Some components are started separately from Docker Compose during local development.

---

## 🔐 Authentication & Configuration

- Keycloak is provisioned with the development realm configuration at `fta-environment/keycloak/football-app-realm.json`.
- The Angular application uses authenticated routes with actor-role requirements.
- The API Gateway and secured Spring services validate JWTs using the configured Keycloak issuer and JWK endpoint.
- User Management maintains an operational projection of Keycloak users and publishes versioned identity events. Keycloak remains the identity provider and password authority.
- Service base URLs are centralized in `fta-ui/src/environments/service-urls.ts`; gateway downstream URLs can be overridden through environment variables.

**Local security note:** the Compose file contains development defaults intended only for local use. Configure unique credentials, Keycloak client secrets, database passwords and service tokens through environment variables before using a shared or production environment. Never commit real secrets.

---

## 🧪 Testing & CI

The repository includes GitHub Actions workflows for:

- Spring Boot backend compilation and tests
- Angular dependency installation and production build
- Python AI service tests
- Match-agent calculation tests
- Tournament/Kafka service tests
- Docker Compose validation and AI image builds
- PostgreSQL and MongoDB seed-data validation

Run the relevant checks locally:

```bash
# Angular
cd fta-ui
npm ci
npm run build

# Python service (run inside its service directory)
pip install -r requirements-dev.txt
python -m pytest -q

# Java service (run from repository root)
mvn -f fta-backend/player/pom.xml test
```

---

## 🤝 Contributing

Contributions are welcome! Please keep changes focused and follow the existing service boundaries.

### Development workflow

1. Fork the repository and clone your fork.
2. Create a feature branch from the latest `main` branch:

   ```bash
   git checkout main
   git pull origin main
   git checkout -b feature/your-feature-name
   ```

3. Make the change within the relevant module.
4. Add or update tests and documentation.
5. Run the relevant build and test commands.
6. Commit with a descriptive message and push your branch.
7. Open a Pull Request with a clear summary, implementation notes and test evidence.

### Code style guidelines

- **Java**: Follow Spring Boot conventions, keep controllers/services/repositories focused, validate API input and add tests for business logic.
- **Angular**: Follow the Angular style guide, keep components focused, reuse shared UI/API abstractions and avoid hardcoded service URLs.
- **Python**: Keep each agent independently testable, validate message schemas and make Kafka processing idempotent.
- **Data ownership**: Access another service's business data through its API or published events; do not couple services through another service's database.
- **Security**: Do not commit credentials or tokens. Keep authorization checks on the backend, not only in the UI.
- **Pull Requests**: Keep each PR scoped to a feature or fix and include relevant test results.

---

## 🎯 Contribution Ideas

1. **Football Operations**: Extend player, team, referee, organizer and supporter workflows.
2. **Analytics**: Add explainable performance indicators and richer tournament insights.
3. **AI Agents**: Improve model evaluation, data quality, monitoring and agent observability.
4. **Event-driven Processing**: Extend outbox coverage, retries, idempotency and dead-letter monitoring.
5. **Frontend Experience**: Improve responsive actor dashboards, accessibility and reusable components.
6. **Platform Reliability**: Add integration tests, tracing, health checks and deployment automation.
7. **Localization**: Expand multilingual support across actor workspaces.

---

## 📚 Resources

### Project Documentation

- [System Architecture](fta-diagrams/ARCHITECTURE.md)
- [AI & Kafka Architecture](fta-ai/ARCHITECTURE.md)
- [Backend Documentation](fta-backend/README.md)
- [Frontend Documentation](fta-ui/README.md)
- [AI Services Documentation](fta-ai/README.md)
- [User Management Service](fta-backend/user-management/README.md)
- [API Gateway](fta-backend/gateway/README.md)

### Technology Documentation

- [Spring Boot](https://spring.io/projects/spring-boot)
- [Spring Cloud](https://spring.io/projects/spring-cloud)
- [Angular](https://angular.dev/)
- [FastAPI](https://fastapi.tiangolo.com/)
- [Apache Kafka](https://kafka.apache.org/documentation/)
- [Keycloak](https://www.keycloak.org/documentation)
- [Docker Compose](https://docs.docker.com/compose/)
- [PostgreSQL](https://www.postgresql.org/docs/)
- [MongoDB](https://www.mongodb.com/docs/)

---

## 🙌 Thank You

Thank you for exploring the **Football Tournament Management System**! The goal is to provide a modular foundation for connected football operations, combining reliable domain services, an intuitive multi-actor interface and event-driven analytics.

If you have questions, ideas or feedback, feel free to open an issue or start a discussion in the repository.

**Let's make football management smarter, more connected and easier to operate!** ⚽
