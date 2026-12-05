import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";

export interface RefereeMatchDetails {
  id: string;
  date: string;
  time: string;
  homeTeamName: string;
  awayTeamName: string;
  tournamentName: string;
  stadiumName: string;
  round: string | null;
  matchNumber: number | null;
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
  private readonly matchUrl = "http://localhost:8057";
  private readonly refereeUrl = "http://localhost:8100/referee";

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
  saveParticipation(request: unknown): Observable<unknown> {
    return this.http.post(`${this.matchUrl}/participations`, request);
  }
  saveResult(request: unknown): Observable<unknown> {
    return this.http.post(`${this.matchUrl}/results`, request);
  }
  tournaments(): Observable<unknown> {
    return this.http.get(`${this.refereeUrl}/integrations`);
  }
}
