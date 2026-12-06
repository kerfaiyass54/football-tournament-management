# Project Summary

## Overview

FTA is a multi-part football (soccer) management platform. It combines an Angular web application, a set of Spring Boot backend services, Python-based AI/analytics services, and database and local-environment setup resources.

The platform supports role-specific workflows for administrators, builders, managers, organizers, players, referees, supporters, and teams. Its backend services cover areas such as team and player management, tournaments and matches, training, stadium operations, ticketing, and injuries. Kafka-based event integration connects selected workflows across services, while AI and analytics components provide match explanations, ratings, statistics, and related functionality.

## Languages, frameworks, and libraries

- **Java** — Backend service implementation.
- **Spring Boot** — Java microservices and REST APIs.
- **Maven** — Java project builds, with Maven Wrapper scripts included in each service.
- **Python** — AI, match-agent, tournament-agent, and platform-analytics code.
- **Angular and TypeScript** — Frontend application, with HTML templates and CSS styling.
- **Node.js / npm** — Frontend dependency and build tooling, indicated by the UI `package.json`.
- **PostgreSQL and MongoDB** — Database initialization and seed scripts are present for both database families.
- **Apache Kafka** — Event-driven integration for match results, match events, schedules, training schedules, and player injury changes.
- **Gemini integration** — Backend services contain Gemini-related service classes for AI-assisted interactions.
- **OpenAPI** — The builder service includes OpenAPI configuration.

The supplied file listing does not include all dependency manifests or source details, so specific library versions and the complete dependency set cannot be confirmed from the file inventory alone.

## Project purpose and main components

### Frontend — `fta-ui`

The Angular application provides role-oriented workspaces and pages. Feature areas include:

- **Admin:** management of builders, locations, managers, organizers, players, referees, supporters, and teams; statistics and details.
- **Builder:** stadiums, fields, stadium operations, and details.
- **Manager:** careers and offers, squad, team information, calendar, statistics, tournaments, and training sessions.
- **Organizer:** tournament, team, referee, match, schedule, and ticketing workflows.
- **Player:** career, contracts, transfers, matches, injuries, performance, training, and calendar.
- **Referee:** matches, results, player ratings, tournaments, and calendar.
- **Supporter:** teams, tournaments, matches, tickets, and calendar.
- **Team:** roster, manager, schedule, tournaments, training, facilities, and transfers.

Shared UI components include navigation, search, notifications, tables, charts, data cards, and actor-oriented home pages.

### Backend — `fta-backend`

The backend is divided into Spring Boot services, each generally having its own Maven project, configuration, source code, and tests:

- **`builder`** — Builder records, facilities, and AI-assisted chat/query features.
- **`config-server`** — Centralized configuration, including per-service configuration files.
- **`discover-server`** — Service discovery.
- **`gateway`** — API gateway.
- **`injury`** — Injury records and event publishing.
- **`manager`** — Manager profiles, careers, offers, team assignments, and injury-event integration.
- **`match`** — Matches, events, results, and match-related Kafka publishing.
- **`organizer`** — Organizer management and AI-assisted queries.
- **`player`** — Player records, contracts, transfers, team assignments, and player event publishing.
- **`referee`** — Referee management and related integration/query features.
- **`stadium`** — Stadiums and facility operations.
- **`supporter`** — Supporter profiles, locations, and supporter-facing portal functionality.
- **`team`** — Teams, rosters, relationships, schedules, training, transfers, and Kafka event consumers.
- **`ticket`** — Tickets and purchases.
- **`tournament`** — Tournament management and orchestration, fixture/team-distribution agents, and match-result consumption.
- **`Train`** — Training sessions and fields, including training-schedule event publishing.

The backend also includes integration contracts and documentation for CRUD behavior, match events, and injury/Kafka integration.

### AI and analytics — `fta-ai`

The Python services are organized by capability:

- **`ai_explainer`** — Match explanation components.
- **`match_agents`** — Event, player-rating, and team-statistics agents.
- **`tournament_agents`** — Tournament statistics agent.
- **`platform_analytics`** — Platform analytics application, configuration, schemas, and upstream integration.

Individual Python components include their own `requirements.txt` files where shown.

### Databases and environment

- **`fta-database`** contains database initialization and seed scripts, including PostgreSQL and MongoDB-oriented assets.
- **`fta-backend/databases_mongodb`** and **`fta-backend/databases_postgresql`** contain additional initialization files.
- **`fta-environment/docker-compose.yml`** provides the listed Docker Compose environment definition.

## Build, configuration, and project files

The following paths are relevant to building or configuring the project. Paths are listed individually, based on the supplied file inventory.

### Root

- `/README.md`

### AI services

- `/fta-ai/match_agents/event_agent/requirements.txt`
- `/fta-ai/match_agents/player_rating_agent/requirements.txt`
- `/fta-ai/match_agents/team_statistics_agent/requirements.txt`
- `/fta-ai/platform_analytics/requirements.txt`
- `/fta-ai/tournament_agents/tournament_statistics_agent/requirements.txt`

### Backend contracts and integration documentation

- `/fta-backend/CRUD_CONTRACT.md`
- `/fta-backend/INJURY_KAFKA_INTEGRATION.md`
- `/fta-backend/match/README-match-events.md`

### Backend service build and configuration files

Each Java backend service has a Maven POM, Maven Wrapper scripts, and typically an `application.yml` configuration file.

- `/fta-backend/Train/pom.xml`
- `/fta-backend/Train/mvnw`
- `/fta-backend/Train/mvnw.cmd`
- `/fta-backend/Train/src/main/resources/application.yml`

- `/fta-backend/builder/pom.xml`
- `/fta-backend/builder/mvnw`
- `/fta-backend/builder/mvnw.cmd`
- `/fta-backend/builder/src/main/resources/application.yml`
- `/fta-backend/builder/src/main/resources/db/migration/V2__builder_facility_links.sql`

- `/fta-backend/config-server/pom.xml`
- `/fta-backend/config-server/mvnw`
- `/fta-backend/config-server/mvnw.cmd`
- `/fta-backend/config-server/src/main/resources/application.yml`
- `/fta-backend/config-server/src/main/resources/configurations/builder-service.yml`
- `/fta-backend/config-server/src/main/resources/configurations/discovery-service.yml`
- `/fta-backend/config-server/src/main/resources/configurations/injury-service.yml`
- `/fta-backend/config-server/src/main/resources/configurations/manager-service.yml`
- `/fta-backend/config-server/src/main/resources/configurations/match-service.yml`
- `/fta-backend/config-server/src/main/resources/configurations/organizer-service.yml`
- `/fta-backend/config-server/src/main/resources/configurations/player-service.yml`
- `/fta-backend/config-server/src/main/resources/configurations/referee-service.yml`
- `/fta-backend/config-server/src/main/resources/configurations/stadium-service.yml`
- `/fta-backend/config-server/src/main/resources/configurations/supporter-service.yml`
- `/fta-backend/config-server/src/main/resources/configurations/team-service.yml`
- `/fta-backend/config-server/src/main/resources/configurations/ticket-service.yml`
- `/fta-backend/config-server/src/main/resources/configurations/tournament-service.yml`
- `/fta-backend/config-server/src/main/resources/configurations/train-service.yml`

- `/fta-backend/discover-server/pom.xml`
- `/fta-backend/discover-server/mvnw`
- `/fta-backend/discover-server/mvnw.cmd`
- `/fta-backend/discover-server/src/main/resources/application.yml`

- `/fta-backend/gateway/pom.xml`
- `/fta-backend/gateway/mvnw`
- `/fta-backend/gateway/mvnw.cmd`
- `/fta-backend/gateway/src/main/resources/application.yml`

- `/fta-backend/injury/pom.xml`
- `/fta-backend/injury/mvnw`
- `/fta-backend/injury/mvnw.cmd`
- `/fta-backend/injury/src/main/resources/application.yml`

- `/fta-backend/manager/pom.xml`
- `/fta-backend/manager/mvnw`
- `/fta-backend/manager/mvnw.cmd`
- `/fta-backend/manager/src/main/resources/application.yml`

- `/fta-backend/match/pom.xml`
- `/fta-backend/match/mvnw`
- `/fta-backend/match/mvnw.cmd`
- `/fta-backend/match/src/main/resources/application.yml`

- `/fta-backend/organizer/pom.xml`
- `/fta-backend/organizer/mvnw`
- `/fta-backend/organizer/mvnw.cmd`
- `/fta-backend/organizer/src/main/resources/application.yml`

- `/fta-backend/player/pom.xml`
- `/fta-backend/player/mvnw`
- `/fta-backend/player/mvnw.cmd`
- `/fta-backend/player/src/main/resources/application.yml`

- `/fta-backend/referee/pom.xml`
- `/fta-backend/referee/mvnw`
- `/fta-backend/referee/mvnw.cmd`
- `/fta-backend/referee/src/main/resources/application.yml`

- `/fta-backend/stadium/pom.xml`
- `/fta-backend/stadium/mvnw`
- `/fta-backend/stadium/mvnw.cmd`
- `/fta-backend/stadium/src/main/resources/application.yml`

- `/fta-backend/supporter/pom.xml`
- `/fta-backend/supporter/mvnw`
- `/fta-backend/supporter/mvnw.cmd`
- `/fta-backend/supporter/src/main/resources/application.yml`

- `/fta-backend/team/pom.xml`
- `/fta-backend/team/mvnw`
- `/fta-backend/team/mvnw.cmd`
- `/fta-backend/team/src/main/resources/application.yml`

- `/fta-backend/ticket/pom.xml`
- `/fta-backend/ticket/mvnw`
- `/fta-backend/ticket/mvnw.cmd`
- `/fta-backend/ticket/src/main/resources/application.yml`

- `/fta-backend/tournament/pom.xml`
- `/fta-backend/tournament/mvnw`
- `/fta-backend/tournament/mvnw.cmd`
- `/fta-backend/tournament/src/main/resources/application.yml`

### Database initialization and seeding

- `/fta-backend/databases_mongodb/init/databases_init`
- `/fta-backend/databases_postgresql/init/builder.sql`
- `/fta-backend/databases_postgresql/init/organizer.sql`
- `/fta-backend/databases_postgresql/init/referee.sql`
- `/fta-database/init.js`
- `/fta-database/init.sql`
- `/fta-database/injury/init.sql`
- `/fta-database/manager/init.js`
- `/fta-database/organizer/init.sql`
- `/fta-database/player/init.js`
- `/fta-database/referee/init.sql`
- `/fta-database/seed-postgres.sh`
- `/fta-database/stadium/init.js`
- `/fta-database/supporter/init.js`
- `/fta-database/team/init.js`
- `/fta-database/train/init.js`

### Local environment

- `/fta-environment/docker-compose.yml`

### Frontend

- `/fta-ui/package.json`
- `/fta-ui/angular.json`
- `/fta-ui/ARCHITECTURE.md`
- `/fta-ui/src/tsconfig.json`
- `/fta-ui/src/tsconfig.app.json`

## Source-code directories

- **Python AI and analytics:** `/fta-ai/ai_explainer/`, `/fta-ai/match_agents/`, `/fta-ai/platform_analytics/`, and `/fta-ai/tournament_agents/`.
- **Java backend services:** each service’s `src/main/java` directory under `/fta-backend/`, including `/fta-backend/Train/src/main/java/`.
- **Java service configuration and resources:** each service’s `src/main/resources/`.
- **Java tests:** each service’s `src/test/java/`.
- **Angular application:** `/fta-ui/src/`, especially `/fta-ui/src/app/`.
- **Angular role-based features:** `/fta-ui/src/app/features/`.
- **Angular shared components and models:** `/fta-ui/src/app/shared/`.
- **Database setup and seed sources:** `/fta-database/` and `/fta-backend/databases_mongodb/`, `/fta-backend/databases_postgresql/`.

## Documentation locations

- `/README.md` — repository-level documentation.
- `/fta-backend/README.md` — backend documentation.
- `/fta-backend/CRUD_CONTRACT.md` — CRUD contract documentation.
- `/fta-backend/INJURY_KAFKA_INTEGRATION.md` — injury event integration documentation.
- `/fta-backend/match/README-match-events.md` — match-event documentation.
- `/fta-ai/match_agents/README.md` — match-agent overview.
- `/fta-ai/match_agents/event_agent/README.md` — event-agent documentation.
- `/fta-ai/match_agents/player_rating_agent/README.md` — player-rating-agent documentation.
- `/fta-ai/match_agents/team_statistics_agent/README.md` — team-statistics-agent documentation.
- `/fta-ai/platform_analytics/README.md` — platform-analytics documentation.
- `/fta-ai/tournament_agents/tournament_statistics_agent/README.md` — tournament-statistics-agent documentation.
- `/fta-ui/README.md` — frontend documentation.
- `/fta-ui/ARCHITECTURE.md` — frontend architecture documentation.