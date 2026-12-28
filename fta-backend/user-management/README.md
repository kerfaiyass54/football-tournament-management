# User Management service

Port: 8110. PostgreSQL database: `user_management`. Keycloak is the identity provider and password authority; this service stores an operational user projection and account-to-actor references.

## Canonical application roles

The supported realm roles are `ADMIN`, `BUILDER`, `MANAGER`, `ORGANIZER`, `PLAYER`, `REFEREE`, `SUPPORTER` and `TEAM`. User Management validates role assignments against this catalog. A user's `actorType` is always included in their assigned roles, so changing the actor type updates the Keycloak role mapping and the event projection together. Keycloak built-in roles are not copied into the application role list.

## Account synchronization contract

- Account create/update/disable/delete operations must be performed through this service and Keycloak Admin REST API.
- New accounts require a unique temporary password. Keycloak marks it temporary and requires a password change at the first successful login. Do not use a shared default such as `1234`; use a unique, high-entropy temporary password for each account.
- Each successful account mutation writes a versioned `identity.user-events` outbox record in the same PostgreSQL transaction as the local projection.
- The outbox publisher retries unpublished records; consumers should be idempotent on `eventId` and `version`.
- Builder, Manager, Organizer, Player, Referee, Supporter and Team consume the same event topic into their local identity projection. Profile changes such as email, first name and last name, actor references, enabled state and application roles are included in each event.
- A scheduled reconciliation job reads Keycloak users and realm roles every 60 seconds by default. It imports Keycloak-created users (including the bootstrap administrator) into the local PostgreSQL projection and publishes changes made directly in Keycloak back to the domain services. Normal account changes should still go through User Management to preserve event ordering.
- Never store user passwords or Keycloak access tokens in this database.

Event envelope: `eventId`, `eventType`, `keycloakId`, `username`, `email`, `firstName`, `lastName`, `actorType`, `actorReferenceId`, `enabled`, `emailVerified`, `roles`, `version`, `deletedAt`, `occurredAt`.

## Bootstrap administrator

Set `FTA_BOOTSTRAP_ADMIN_USERNAME`, `FTA_BOOTSTRAP_ADMIN_EMAIL` and `FTA_BOOTSTRAP_ADMIN_PASSWORD` in the uncommitted `fta-environment/.env` file before starting the environment. The Keycloak bootstrap script creates the `ADMIN` realm-role assignment. User Management then imports that account into PostgreSQL during its scheduled reconciliation and publishes the resulting identity event to all domain services. The bootstrap password is temporary and must be changed on first login.

Set `KEYCLOAK_ADMIN_CLIENT_SECRET` to a confidential client secret before enabling account administration. The service must not be exposed publicly; route it through the authenticated gateway.


## Role-service profile events

Role services publish profile changes to `identity.user-profile-events`. Each message contains:

```json
{
  "eventId": "uuid",
  "eventType": "ROLE_PROFILE_UPSERTED",
  "sourceService": "player",
  "actorReferenceId": "domain-record-id",
  "name": "Full Name",
  "role": "PLAYER",
  "occurredAt": "ISO-8601 timestamp"
}
```

The User Management consumer verifies that the role matches the publishing service, locates the already provisioned account by `actorType` + `actorReferenceId`, updates the Keycloak and PostgreSQL profile, and republishes the canonical `identity.user-events` event. All role services publish after their create/update operations.

Role-domain records currently do not own login email addresses or credentials. Therefore, a role profile event updates an identity that has already been provisioned and linked to that service record; it deliberately does not create a Keycloak login from a name alone. Provision the account first through User Management and link its `actorType` and `actorReferenceId`.
