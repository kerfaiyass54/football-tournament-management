// Presentation DTOs returned by the Team details endpoint.
export interface TeamSummary {
  id: string;
  name: string;
  city: string;
  ranking: number | null;
  creationDate: string;
  color1: string;
  color2: string;
  status: string;
  establishYear: number | null;
  budget: number | null;
  stadiumName: string | null;
  playerNames: string[];
  managerNames: string[];
}

export interface TeamSelectionOption {
  id: string;
  name: string;
  city: string;
}

export interface TeamPage<T> { content: T[]; totalElements: number; totalPages: number; }

export interface MatchResultSummary {
  id: string;
  match?: string;
  homeTeamName?: string;
  awayTeamName?: string;
  winnerTeamName?: string | null;
  homeGoals: number;
  awayGoals: number;
}

export interface TournamentSummary {
  id: string;
  name: string;
  type: string;
  format: string;
  dateStart: string;
  dateEnd: string;
  status: string;
  teamNames: string[];
  organizerName?: string;
}

export interface PlayerMatchPerformance {
  id: string;
  playerName?: string;
  match?: string;
  minutesPlayed: number;
  rating: number;
  cards: string[];
  goals: number;
  assists: number;
}

export interface PlayerPerformanceDetails {
  playerName: string;
  performances: PlayerMatchPerformance[];
}

export interface PlayerPerformanceSummary {
  playerName: string;
  appearances: number;
  minutesPlayed: number;
  averageRating: number;
  goals: number;
  assists: number;
  cards: number;
}

export interface TeamClubStatistics {
  players: number;
  managers: number;
  contracts: number;
  transfers: number;
  careers: number;
  stadiumName: string | null;
  ranking: number | null;
  budget: number | null;
}

export interface TeamPerformanceStatistics {
  matchesPlayed?: number;
  wins?: number;
  draws?: number;
  losses?: number;
  goalsFor?: number;
  goalsAgainst?: number;
  goalDifference?: number;
  possessionPercent?: number;
  averageGoalsFor?: number;
  averageGoalsAgainst?: number;
  totals?: Record<string, number>;
}

export interface TeamDetailsResponse {
  team: TeamSummary;
  clubStatistics: TeamClubStatistics;
  matchResults: MatchResultSummary[];
  tournaments: TournamentSummary[];
  playerPerformances: PlayerPerformanceDetails[];
  performanceStatistics: TeamPerformanceStatistics | null;
  unavailableSources: string[];
}
