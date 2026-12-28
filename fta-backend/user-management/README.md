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


## Role-service profile events and three-way reconciliation

Builder, Manager, Organizer, Player, Referee, Supporter and Team publish versioned profile events to `identity.user-profile-events` after create/update operations. The event includes `eventId`, `schemaVersion`, `eventType`, `sourceService`, `actorReferenceId`, `name`, `profile.name`, `role` and `occurredAt`. Producers wait for the Kafka broker acknowledgement and fail the publishing operation if the message cannot be acknowledged.

Before processing a message, User Management verifies broker connectivity and that the configured topic exists. A scheduled health check performs the same broker/topic check every 60 seconds by default.

For each event, User Management validates the source-service/role pair and reconciles the actor reference against both identity stores:

- If the account exists in PostgreSQL and Keycloak, it aligns the profile name, username/email projection, enabled/email-verified state and application roles.
- If the account is in Keycloak but missing from PostgreSQL, it imports the Keycloak representation into PostgreSQL.
- If the account is in PostgreSQL but missing from Keycloak, it recreates the Keycloak identity as disabled and retains the application roles. An administrator must safely reset credentials before re-enabling it.
- If the account is absent from both stores, the event is stored in PostgreSQL as pending and retried every 30 seconds. It is not discarded; once the identity is provisioned in User Management or appears in Keycloak, the event is reconciled automatically. Role-domain models do not currently own login email addresses or credentials, so the pending event cannot create a new login identity by itself.

After reconciliation, User Management publishes the canonical `identity.user-events` event so the role services can update their local identity projections. The regular Keycloak reconciliation job remains enabled as a second synchronization path.

The role services currently expose a display name and domain-record ID, not login email or username. Those identity fields remain sourced from User Management/Keycloak; add them to the role-domain models before expecting role services to publish them.
