import { ADMIN_ACTOR } from "./admin.actor";
import { BUILDER_ACTOR } from "./builder.actor";
import { MANAGER_ACTOR } from "./manager.actor";
import { ORGANIZER_ACTOR } from "./organizer.actor";
import { PLAYER_ACTOR } from "./player.actor";
import { REFEREE_ACTOR } from "./referee.actor";
import { SUPPORTER_ACTOR } from "./supporter.actor";
import { TEAM_ACTOR } from "./team.actor";

/** Local development identities only. Replace these IDs with real persisted IDs. */
export const ACTOR_IDS = {
  admin: ADMIN_ACTOR,
  builder: BUILDER_ACTOR,
  manager: MANAGER_ACTOR,
  organizer: ORGANIZER_ACTOR,
  player: PLAYER_ACTOR,
  referee: REFEREE_ACTOR,
  supporter: SUPPORTER_ACTOR,
  team: TEAM_ACTOR,
} as const;

/** Explicit URL identity wins; configured local identity is the development fallback. */
export function resolveActorId(
  actor: keyof typeof ACTOR_IDS,
  queryValue?: string | null,
): string {
  const configured = Object.values(ACTOR_IDS[actor])[0];
  return queryValue?.trim() || configured;
}
