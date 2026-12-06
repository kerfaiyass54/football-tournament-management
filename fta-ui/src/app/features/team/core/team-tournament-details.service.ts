import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { forkJoin, Observable } from "rxjs";
import { API_CONFIG } from "../../../shared/config/api.config";

export interface TournamentRecord {
  id: string; name: string; type: string; format: string; nbrTeams: number;
  dateStart: string; dateEnd: string; status: string; teamIds: string[];
}
export interface TournamentStanding {
  id: string; points: number; ranking: number; goalsFor: number; goalsAgainst: number;
  wins: number; draws: number; losses: number; groupId?: string; teamId: string;
}
export interface TournamentResult { id:string; matchId:string; tournamentId:string; homeTeamId:string; awayTeamId:string; homeGoals:number; awayGoals:number; winnerTeamId?:string | null; }
export interface TournamentMatch {
  id: string; date: string; time: string; homeTeamName: string; awayTeamName: string;
  stadiumName: string; refereeName: string; round: string; status: string;
}
export interface TeamPerformanceRow {
  playerName: string; performances: Array<{ id: string; match?: string; minutesPlayed: number; rating: number; goals: number; assists: number; cards: string[] }>;
}
@Injectable({ providedIn: "root" })
export class TeamTournamentDetailsService {
  private readonly http = inject(HttpClient);
  getTournament(id: string): Observable<TournamentRecord> {
    return this.http.get<TournamentRecord>(`${API_CONFIG.services.tournament}/${encodeURIComponent(id)}`);
  }
  getStandings(id: string): Observable<TournamentStanding[]> {
    return this.http.get<TournamentStanding[]>(`${API_CONFIG.services.tournament}/${encodeURIComponent(id)}/standings`);
  }
  getResults(id:string): Observable<TournamentResult[]> {
    return this.http.get<TournamentResult[]>(`${API_CONFIG.services.match}/results/tournament/${encodeURIComponent(id)}`);
  }
  getMatches(id: string): Observable<TournamentMatch[]> {
    return this.http.get<TournamentMatch[]>(`${API_CONFIG.services.match}/matches/tournament/${encodeURIComponent(id)}/details`);
  }
  getTeamPerformance(teamId: string): Observable<{ playerPerformances: TeamPerformanceRow[] }> {
    return this.http.get<{ playerPerformances: TeamPerformanceRow[] }>(`${API_CONFIG.services.team}/${encodeURIComponent(teamId)}/details`);
  }
}
