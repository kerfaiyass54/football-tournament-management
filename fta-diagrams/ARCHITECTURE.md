# Football Tournament Management — System Architecture

A compact, implementation-oriented view of the current repository. The Java services own business records; Python services provide analytics, explanations and derived AI results. The Angular app consumes HTTP APIs, while Kafka carries asynchronous workflows.

## Technology logos

<p align="left">
  <img src="https://cdn.simpleicons.org/angular/DD0031" alt="Angular" height="34" />
  <img src="https://cdn.simpleicons.org/springboot/6DB33F" alt="Spring Boot" height="34" />
  <img src="https://cdn.simpleicons.org/python/3776AB" alt="Python" height="34" />
  <img src="https://cdn.simpleicons.org/fastapi/009688" alt="FastAPI" height="34" />
  <img src="https://cdn.simpleicons.org/apachekafka/231F20" alt="Apache Kafka" height="34" />
  <img src="https://cdn.simpleicons.org/postgresql/4169E1" alt="PostgreSQL" height="34" />
  <img src="https://cdn.simpleicons.org/mongodb/47A248" alt="MongoDB" height="34" />
  <img src="https://cdn.simpleicons.org/docker/2496ED" alt="Docker" height="34" />
  <img src="https://cdn.simpleicons.org/elasticsearch/005571" alt="Elasticsearch" height="34" />
</p>

## Whole-system view

```mermaid
flowchart TB
  U["Actors: Admin · Builder · Team · Player · Manager · Organizer · Referee · Supporter"]
  UI["Angular 21 UI<br/>Role workspaces · dashboards · calendars · CRUD"]
  GW["Spring Cloud Gateway<br/>service scaffold · route table pending"]
  DISC["Eureka Discovery"]
  CFG["Spring Cloud Config"]
  subgraph JAVA["Spring Boot domain services — authoritative business data"]
    ADM["Admin"]
    BLD["Builder · Stadium"]
    TEAM["Team"]
    PLAYER["Player"]
    MGR["Manager"]
    ORG["Organizer"]
    REF["Referee"]
    MATCH["Match · Participation · Result"]
    TOUR["Tournament · Ticket"]
    TRAIN["Training"]
    INJ["Injury"]
  end
  subgraph DATA["Persistence"]
    PG[("PostgreSQL")]
    MG[("MongoDB")]
  end
  K[["Apache Kafka<br/>domain events · requests · replies · DLQs"]]
  subgraph PY["Python / FastAPI AI services"]
    EX["Structured-data explainer"]
    PA["Platform analytics"]
    EV["Match event classifier"]
    PR["Player rating agent"]
    TS["Team statistics agent"]
    TD["Tournament draw orchestrator"]
    TST["Tournament statistics"]
  end
  U --> UI
  UI -. "future gateway routing" .-> GW
  UI -->|"REST / JSON via Angular dev proxy<br/>production reverse proxy pending"| ADM
  UI --> BLD
  UI --> TEAM
  UI --> PLAYER
  UI --> MGR
  UI --> ORG
  UI --> REF
  UI --> MATCH
  UI --> TOUR
  UI --> TRAIN
  UI --> INJ
  DISC -. registration .-> JAVA
  CFG -. configuration .-> JAVA
  JAVA <--> PG
  JAVA <--> MG
  MATCH -->|"match.events.raw · participation events"| K
  K --> EV
  K --> PR
  K --> TS
  EV -->|"match.events.enriched"| K
  PR -->|"player.ratings.calculated"| K
  TS -->|"match.statistics.calculated"| K
  TOUR -->|"tournament.draw.requests"| K
  K -->|"tournament.draw.completed"| TOUR
  K -->|"events + derived results"| MG
  UI -->|"analytics overview / entity drill-down"| PA
  UI -->|"explain structured API response"| EX
  UI -->|"read-only tournament insights"| TST
  PA -->|"HTTP read-only aggregation"| JAVA
  TST -->|"HTTP read-only aggregation"| TOUR
  TST --> TEAM
  TST --> BLD
```

## Interactions — briefly

| Flow | Interaction |
|---|---|
| User interface → backend | Angular actor workspaces call domain REST APIs; Java services validate and persist authoritative records. |
| Backend → databases | Each domain service reads/writes its owned PostgreSQL or MongoDB data. The UI never accesses databases directly. |
| Match intelligence | Match service publishes outbox events to Kafka; event, player-rating and team-statistics agents consume them and publish derived results. |
| Tournament draw | Tournament service sends a correlated draw request; Python agents validate groups/fixtures and reply; Tournament service persists the accepted result. |
| Platform analytics | FastAPI aggregates read-only counts from configured Java APIs; unavailable upstreams remain explicitly unavailable. |
| Data explanation | Angular sends a bounded structured response and question to the FastAPI explainer; it returns a concise deterministic explanation. |
| Tournament insights | Python statistics service reads tournament/team/stadium APIs and returns derived summaries without owning domain records. |

## Local development endpoints

| Component | Host endpoint |
|---|---:|
| Angular UI | `http://localhost:4200` |
| Spring Cloud Gateway | `http://localhost:8080` (service scaffold; routes not configured yet) |
| Eureka | `http://localhost:8761` |
| Config Server | `http://localhost:8888` |
| Platform analytics | `http://localhost:8020` |
| Structured-data explainer | `http://localhost:8021` |
| Tournament statistics agent | `http://localhost:8033` |
| Match event / player rating / team statistics agents | `8030 / 8031 / 8032` |
| Tournament draw orchestrator | `http://localhost:8121` |
| Kafka (host / containers) | `localhost:9092 / kafka:29092` |
| PostgreSQL / MongoDB | `localhost:5433 / localhost:27018` |

> The Gateway service exists but does not yet have a verified route table; the current Angular development proxy calls domain services directly. A production reverse-proxy / gateway routing configuration remains a deployment task. Keycloak exists in the development infrastructure, but authentication is intentionally outside the scope of the current UI integration task.

## Ownership rule

Java domain services are the source of truth. Python services calculate, explain or aggregate; they must not directly mutate Java-owned business records. Kafka consumers must remain idempotent because delivery is at-least-once.
