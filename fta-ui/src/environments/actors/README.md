# Local actor identities

Each actor has an individual development configuration in this folder:

- `admin.actor.ts`
- `builder.actor.ts`
- `manager.actor.ts`
- `organizer.actor.ts`
- `player.actor.ts`
- `referee.actor.ts`
- `supporter.actor.ts`
- `team.actor.ts`

Change the IDs in these files to match records in your local databases. Values are strings intentionally, because most services use UUID/string identifiers while Builder currently uses a numeric ID.

`index.ts` exports `ACTOR_IDS` and `resolveActorId`. An explicit route/query ID takes precedence; configured IDs are only a local development fallback.

**Security:** these are test identities, not authentication. Never use these values to authorize users or ship real account IDs in a public production build. Production identity must come from the authenticated user's token/backend mapping.
