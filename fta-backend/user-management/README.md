# User Management service

Port: 8110. PostgreSQL database: `user_management`. Keycloak remains the identity provider and password authority; this service stores an operational user projection and account-to-actor references.

## Account synchronization contract

- Account create/update/disable/delete operations must be performed through this service and Keycloak Admin REST API.
- Each successful account mutation writes a versioned `identity.user-events` outbox record in the same PostgreSQL transaction as the local projection.
- The outbox publisher retries unpublished records; consumers should be idempotent on `eventId` and `version`.
- A scheduled reconciliation job compares Keycloak users with the local projection so administrative changes made directly in Keycloak are eventually reflected. Direct changes should be avoided in normal operations.
- Never store user passwords or Keycloak access tokens in this database.

Event envelope: `eventId`, `eventType`, `keycloakId`, `username`, `email`, `actorType`, `actorReferenceId`, `enabled`, `roles`, `version`, `occurredAt`.

Set `KEYCLOAK_ADMIN_CLIENT_SECRET` to a confidential client secret before enabling account administration. The service must not be exposed publicly; route it through the authenticated gateway.