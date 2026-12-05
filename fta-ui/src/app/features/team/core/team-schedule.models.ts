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

export interface MatchScheduleItem {
  id: string;
  matchId?: string;
  date: string;
  time: string;
  type: string;
  tournamentId?: string;
  homeTeamId: string;
  awayTeamId: string;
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
