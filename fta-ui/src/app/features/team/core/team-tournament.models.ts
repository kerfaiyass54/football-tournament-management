export interface TournamentTeamStatistics {
  teamId: string;
  name: string;
  city?: string;
  ranking?: number | null;
  points: number;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goalsFor: number;
  goalsAgainst: number;
  squadSize: number;
  managers: number;
  contracts: number;
  budget: string;
  stadiumId?: string;
  stadiumName?: string;
}

export interface TournamentDashboardItem {
  tournamentId: string;
  name: string;
  type: string;
  format: string;
  status: string;
  classification: "RUNNING" | "UPCOMING" | "FINISHED" | "CANCELLED";
  dateStart: string;
  dateEnd: string;
  expectedTeams: number;
  registeredTeams: number;
  teamCount: number;
  completionPercent: number;
  totalMatchesPlayed: number;
  averagePoints: number;
  totalSquadPlayers: number;
  totalTeamBudget: string;
  teams: TournamentTeamStatistics[];
  insights: string[];
  unavailableTeams?: string[];
}

export interface TournamentDashboardResponse {
  running: TournamentDashboardItem[];
  upcoming: TournamentDashboardItem[];
  finished: TournamentDashboardItem[];
  cancelled: TournamentDashboardItem[];
  unavailableSources: string[];
}
