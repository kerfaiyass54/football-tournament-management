# Admin service

The Admin service provides an authenticated administration boundary for Keycloak users, supporter locations and cross-service aggregate counts.

## Configuration

Set these environment variables before starting the service:

- `KEYCLOAK_URL` (defaults to `http://localhost:7080`)
- `KEYCLOAK_REALM` (required)
- `KEYCLOAK_ISSUER_URI` (required; must exactly match the realm token issuer)
- `KEYCLOAK_ADMIN_CLIENT_ID` (defaults to `fta-admin-service`)
- `FRONTEND_ALLOWED_ORIGINS` (comma-separated exact browser origins; defaults to `http://localhost:4200`)
- `KEYCLOAK_ADMIN_CLIENT_SECRET` (required)

Create a confidential Keycloak client with service accounts enabled. Grant its service account the minimum required realm-management roles: `view-users`, `query-users`, `manage-users`, and `manage-realm` for realm-role assignments. Do not commit the client secret.

All Admin endpoints require a bearer token containing the realm role `ADMIN`. The service account used for Keycloak administration is separate from the human administrator's access token.

## Run

```bash
mvn spring-boot:run
```

The Config Server must expose `admin-service.yml`. The service listens on port 8092.

## Endpoints

- `GET/POST /admin/users`
- `GET /admin/users/{id}`
- `PATCH /admin/users/{id}/enabled?value=true|false`
- `PUT /admin/users/{id}/roles`
- `DELETE /admin/users/{id}`
- `GET/POST /admin/locations`
- `PUT/DELETE /admin/locations/{id}`
- `GET /admin/stats`

A value of `-1` in the aggregate statistics response means the corresponding microservice was unavailable; it is not interpreted as zero.
