export type ActorRole =
  | "admin"
  | "supporter"
  | "player"
  | "manager"
  | "referee"
  | "organizer"
  | "builder";

export interface ActorSummary {
  id: string;
  displayName: string;
  role: ActorRole;
  active?: boolean;
}
