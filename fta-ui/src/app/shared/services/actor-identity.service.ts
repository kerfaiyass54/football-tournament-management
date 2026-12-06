import { Injectable } from "@angular/core";
import { ACTOR_IDS, resolveActorId } from "../../../environments/actors";

export type ActorKey = keyof typeof ACTOR_IDS;

/**
 * Development identity resolver.
 * Route/query IDs always take precedence over local defaults.
 * This is not an authentication or authorization mechanism.
 */
@Injectable({ providedIn: "root" })
export class ActorIdentityService {
  readonly ids = ACTOR_IDS;

  resolve(actor: ActorKey, routeId?: string | null): string {
    return resolveActorId(actor, routeId);
  }
}
