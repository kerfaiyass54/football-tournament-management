# Football Tournament Management UI

Angular 21 frontend for the Football Tournament Management System. The application contains actor workspaces for Admin, Builder, Team, Player, Manager, Organizer, Referee and Supporter.

## Local development

1. Start the backend and infrastructure from `fta-environment` using the repository's Docker Compose instructions.
2. Start the Spring Boot domain services and Python services required by the pages you want to use.
3. Check or edit the service origins in `src/environments/service-urls.ts`.
4. Start Angular:

```bash
npm install
npm start
```

Open [http://localhost:4200](http://localhost:4200).

## Manually managed service base URLs

All backend origins are maintained in one Angular-imported file:

`src/environments/service-urls.ts`

Each entry is a service origin (scheme + host + port), with no trailing slash. The default values are local:

| Service | Default base URL |
|---|---|
| Admin | `http://localhost:8092` |
| Builder | `http://localhost:8053` |
| Team | `http://localhost:8054` |
| Player | `http://localhost:8051` |
| Manager | `http://localhost:8052` |
| Organizer | `http://localhost:8084` |
| Referee | `http://localhost:8100` |
| Supporter | `http://localhost:8091` |
| Tournament | `http://localhost:8056` |
| Match | `http://localhost:8057` |
| Stadium | `http://localhost:8059` |
| Training | `http://localhost:8040` |
| Injury | `http://localhost:8090` |
| Platform Analytics (Python) | `http://localhost:8020` |
| AI Explainer (Python) | `http://localhost:8021` |
| Tournament Statistics (Python) | `http://localhost:8033` |

Angular imports these origins through `src/app/shared/config/api.config.ts`, which appends each service's API context path. Feature API clients use `API_CONFIG.services.*`; do not hardcode hostnames, ports or proxy prefixes in feature services.

When a service moves to another host or port, edit only `service-urls.ts`. For a different deployment environment, maintain the appropriate environment-specific values in this file (or add a matching environment variant and switch it through the Angular build configuration).

Because the browser now calls each service origin directly, each backend must allow the Angular origin (normally `http://localhost:4200`) through its CORS configuration. Configure the production frontend origin similarly.

## Python integrations

- Admin overview reads aggregate counts and upstream availability from the Python Platform Analytics service. Protected user-management endpoints remain unchanged.
- The Admin overview can send bounded analytics JSON to the Structured Data Explainer for a short explanation.
- Tournament statistics are available through the shared AI API client for tournament-specific screens.
- Match event, player rating, team statistics and tournament draw agents remain asynchronous Kafka workflows. Their outputs are persisted/consumed by the owning Java services; the browser does not connect to Kafka.

## Authentication scope

Authentication is intentionally not being implemented or changed in this integration task. Existing backend security configuration remains as-is.

## Commands

- `npm start` — run Angular
- `npm run build` — create a production build
- `npm run watch` — rebuild on changes
