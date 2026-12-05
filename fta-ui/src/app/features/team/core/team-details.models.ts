export interface TeamSummary {
  id: string;
  name: string;
  city: string;
  ranking: number;
  creationDate: string;
  color1: string;
  color2: string;
  status: string;
  establishYear: number;
  budget: number;
  stadiumId?: string | null;
  playerIds?: string[];
  managerIds?: string[];
}

export interface TeamPage<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
}

export interface MatchResultSummary {
  id: string;
  matchId: string;
  tournamentId: string;
  homeTeamId: string;
  awayTeamId: string;
  homeGoals: number;
  awayGoals: number;
  winnerTeamId?: string | null;
}

export interface TournamentSummary {
  id: string;
  name: string;
  type: string;
  format: string;
  dateStart: string;
  dateEnd: string;
  status: string;
  teamIds: string[];
}

export interface PlayerMatchPerformance {
  id: string;
  playerId: string;
  matchId: string;
  minutesPlayed: number;
  rating: number;
  cards: string[];
  goals: number;
  assists: number;
}

export interface PlayerPerformanceSummary {
  playerId: string;
  appearances: number;
  minutesPlayed: number;
  averageRating: number;
  goals: number;
  assists: number;
  cards: number;
}

export interface TeamClubStatistics {
  teamId: string;
  players: number;
  managers: number;
  contracts: number;
  transfers: number;
  careers: number;
  stadiumId?: string | null;
  ranking: number;
  budget: number;
}

export interface TeamPerformanceStatistics {
  teamId: string;
  matchesPlayed: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  possessionPercent: number;
  averageGoalsFor: number;
  averageGoalsAgainst: number;
  totals: Record<string, number>;
}

export interface TeamDetailsResponse {
  team: TeamSummary;
  clubStatistics: TeamClubStatistics;
  matchResults: MatchResultSummary[];
  tournaments: TournamentSummary[];
  playerPerformances: Record<string, PlayerMatchPerformance[]>;
  performanceStatistics: TeamPerformanceStatistics | null;
  unavailableSources: string[];
}
