# API Gateway

The gateway is the browser-facing API origin (port 8080). Routes are grouped under `/api/{service}/**` and strip the first two path segments before forwarding to the existing microservice. The gateway validates Keycloak JWTs and maps `realm_access.roles` to Spring Security roles.

Role policy is deliberately deny-by-default for API paths: Organizer, Referee, Builder, Supporter, Team, Player and Manager paths require their corresponding realm role (or ADMIN); tournament and match APIs require an authenticated principal. Identity administration is ADMIN-only.

The gateway's JWT issuer must match the browser token issuer. When running in Docker, configure `KEYCLOAK_JWK_SET_URI` to the internal Keycloak address while keeping `KEYCLOAK_ISSUER_URI` equal to the public issuer claim.
