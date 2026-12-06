import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { API_CONFIG } from "../../../shared/config/api.config";

export interface RefereeMatchDetails {
  id: string;
  date: string;
  time: string;
  homeTeamId: string;
  homeTeamName: string;
  homePlayers: { id: string; name: string; number: number | null; position: string }[];
  awayTeamId: string;
  awayTeamName: string;
  awayPlayers: { id: string; name: string; number: number | null; position: string }[];
  tournamentId: string;
  tournamentName: string;
  stadiumName: string;
  round: string | null;
  matchNumber: number | null;
  homeGoals: number | null;
  awayGoals: number | null;
  status: string;
}
export interface RefereeEventRequest {
  type: string;
  period: string;
  minute: number;
  addedTime: number;
  description: string;
  refereeId: string;
  decision: "CONFIRMED" | "REJECTED" | "PENDING";
  teamId?: string;
  playerId?: string;
  relatedPlayerId?: string;
  metadata?: Record<string, unknown>;
}

@Injectable({ providedIn: "root" })
export class RefereeWorkspaceApi {
  private readonly http = inject(HttpClient);
  private readonly matchUrl = API_CONFIG.services.match;
  private readonly refereeUrl = API_CONFIG.services.referee;

  assignedMatches(refereeId: string): Observable<RefereeMatchDetails[]> {
    return this.http.get<RefereeMatchDetails[]>(
      `${this.matchUrl}/matches/referee/${encodeURIComponent(refereeId)}/details`,
    );
  }
  startMatch(matchId: string): Observable<unknown> {
    return this.http.post(`${this.matchUrl}/matches/${encodeURIComponent(matchId)}/start`, {});
  }
  recordEvent(matchId: string, request: RefereeEventRequest): Observable<unknown> {
    return this.http.post(`${this.matchUrl}/matches/${encodeURIComponent(matchId)}/events`, request);
  }
  events(matchId: string): Observable<unknown[]> {
    return this.http.get<unknown[]>(`${this.matchUrl}/matches/${encodeURIComponent(matchId)}/events`);
  }
  participations(matchId: string): Observable<unknown[]> {
    return this.http.get<unknown[]>(`${this.matchUrl}/participations/match/${encodeURIComponent(matchId)}`);
  }
  saveParticipation(matchId: string, request: unknown): Observable<unknown> { return this.http.post(`${this.matchUrl}/matches/${encodeURIComponent(matchId)}/participations`, request); }
  saveParticipations(matchId: string, requests: unknown[]): Observable<unknown[]> { return this.http.post<unknown[]>(`${this.matchUrl}/matches/${encodeURIComponent(matchId)}/participations/batch`, requests); }
  saveResult(request: unknown): Observable<unknown> {
    return this.http.post(`${this.matchUrl}/results`, request);
  }
  tournaments(refereeId: string): Observable<unknown[]> {
    return this.http.get<unknown[]>(`${this.matchUrl}/matches/referee/${encodeURIComponent(refereeId)}/tournaments`);
  }
  referee(refereeId: string): Observable<any> { return this.http.get(`${this.refereeUrl}/${encodeURIComponent(refereeId)}`); }
}
