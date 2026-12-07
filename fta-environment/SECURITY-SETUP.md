# Local authentication and gateway setup

1. Copy `.env.example` to `.env` in this directory.
2. Replace all placeholder passwords and secrets. Keep `.env` local and never commit it.
3. Start the environment from this directory:

   ```bash
   docker compose up -d --build
   ```

4. Start the Angular application from `fta-ui` and use the Keycloak login flow.

## Local endpoints

- Angular: `http://localhost:4200`
- API Gateway: `http://localhost:8080`
- Keycloak: `http://localhost:7080`

The bootstrap account is created only when `FTA_BOOTSTRAP_ADMIN_PASSWORD` is set. Use the configured username and password to sign in, then change the password in Keycloak.

## Network boundaries

- The API Gateway is the public API entry point for the Angular application.
- User Management and the Python AI agents are reachable on the internal Docker network; their host ports are not published.
- Spring Boot services also validate Keycloak JWTs when called directly.
- Actor-specific read/write permissions are enforced at both the gateway and the corresponding Spring service.
- Identity changes are stored in the User Management PostgreSQL database and published through the Kafka outbox to actor-service projections.

The Compose file retains development defaults for local databases. Replace those credentials and add TLS, restricted network rules and production-grade secret management before deploying outside a local development environment.
