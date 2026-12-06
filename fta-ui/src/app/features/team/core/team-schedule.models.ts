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

export interface TeamStatistics {
  teamId: string;
  players: number;
  managers: number;
  contracts: number;
  transfers: number;
  careers: number;
  stadiumId: string | null;
  ranking: number | null;
  budget: number | null;
}

// IDs below are retained for routing and joins; templates must render the display-name fields.
export interface MatchScheduleItem {
  id: string;
  matchId?: string;
  date: string;
  time: string;
  type: string;
  tournamentId?: string;
  homeTeamId: string;
  awayTeamId: string;
  homeTeamName?: string;
  awayTeamName?: string;
  stadiumName?: string;
  refereeName?: string;
  status: string;
  stadiumId?: string;
  refereeId?: string;
  delayReason?: string;
}

export interface TrainingScheduleItem {
  id: string;
  trainingId?: string;
  date: string;
  duration: number;
  exerciseType: string;
  teamId: string;
  fieldId: string;
  fieldName?: string;
}

export interface FinishedMatchEvent {
  eventId: string;
  sequence: number;
  matchId: string;
  teamId?: string;
  playerId?: string;
  type: string;
  period: string;
  minute: number;
  addedTime: number;
  description: string;
  occurredAt: string;
}

export interface TeamScheduleResponse {
  team: TeamOption;
  from: string;
  to: string;
  matches: MatchScheduleItem[];
  trainings: TrainingScheduleItem[];
  finishedEvents: FinishedMatchEvent[];
  unavailableSources: string[];
}

export interface CalendarDay {
  date: Date;
  key: string;
  inCurrentMonth: boolean;
  matchCount: number;
  trainingCount: number;
  finishedCount: number;
}
