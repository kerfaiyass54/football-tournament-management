# Football Tournament Management UI

Angular 21 frontend for the Football Tournament Management System. The application contains actor workspaces for Admin, Builder, Team, Player, Manager, Organizer, Referee and Supporter.

## Local development

1. Start the backend and infrastructure from `fta-environment` using the repository's Docker Compose instructions.
2. Start the Spring Boot domain services and Python services required by the pages you want to use.
3. Start Angular:

```bash
npm install
npm start
```

Open [http://localhost:4200](http://localhost:4200).

## Service communication

The UI uses same-origin development proxy prefixes configured in `proxy.conf.json`. This avoids browser CORS issues while keeping each service independently deployable.

| Prefix | Target |
|---|---|
| `/proxy-admin` | Admin service — 8092 |
| `/proxy-builder` | Builder — 8053 |
| `/proxy-team` | Team — 8054 |
| `/proxy-player` | Player — 8051 |
| `/proxy-manager` | Manager — 8052 |
| `/proxy-organizer` | Organizer — 8084 |
| `/proxy-referee` | Referee — 8100 |
| `/proxy-supporter` | Supporter — 8091 |
| `/proxy-tournament` | Tournament — 8056 |
| `/proxy-match` | Match — 8057 |
| `/proxy-stadium` | Stadium — 8059 |
| `/proxy-train` | Training — 8040 |
| `/proxy-injury` | Injury — 8090 |
| `/proxy-ai-analytics` | FastAPI platform analytics — 8020 |
| `/proxy-ai-explainer` | FastAPI structured-data explainer — 8021 |
| `/proxy-ai-tournament-statistics` | FastAPI tournament statistics — 8033 |

The proxy routes are for local Angular development. For deployment, provide equivalent reverse-proxy routes in the hosting environment.

## Python integrations

- Admin overview reads aggregate counts and upstream availability from the Python Platform Analytics service. Protected user-management endpoints remain unchanged.
- The Admin overview can send bounded analytics JSON to the Structured Data Explainer for a short explanation.
- Tournament statistics are available through the shared AI API client for tournament-specific screens.
- Match event, player rating, team statistics and tournament draw agents remain asynchronous Kafka workflows. Their outputs are persisted/consumed by the owning Java services; the browser does not connect to Kafka.

## Authentication scope

Authentication is intentionally not being implemented or changed in this integration task. Existing backend security configuration remains as-is.

## Commands

- `npm start` — run Angular with the local service proxy
- `npm run build` — create a production build
- `npm run watch` — rebuild on changes
