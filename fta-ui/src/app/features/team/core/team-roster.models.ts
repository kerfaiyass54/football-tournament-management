export interface TeamOption {
  id: string;
  name: string;
  city: string;
}

export interface TeamPage<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
}

export interface PlayerRosterItem {
  id: string;
  playerId?: string;
  teamId?: string;
  number: number;
  name: string;
  age: number;
  nationality: string;
  position: string;
  ability: number | null;
  situation: string;
  marketValue: number;
  height: number;
  weight: number;
  status: string;
  yearOfBirth: number;
}

export interface PlayerInjury {
  injuryId: string | number;
  playerId: string;
  dateOfInjury: string;
  duration: number;
  injuryType: string;
  eventType?: string;
  occurredAt?: string;
}

export interface TeamRosterResponse {
  team: TeamOption;
  players: PlayerRosterItem[];
  injuriesByPlayer: Record<string, PlayerInjury[]>;
  totalPlayers: number;
  injuredPlayers: number;
  availablePlayers: number;
  unavailableSources: string[];
}
