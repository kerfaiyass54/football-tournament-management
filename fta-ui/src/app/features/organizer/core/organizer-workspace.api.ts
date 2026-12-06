import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";

export interface FixtureGenerationRequest {
  groups: number;
  knockoutQualifiers: number;
  stadiumIds: string[];
}

@Injectable({ providedIn: "root" })
export class OrganizerWorkspaceApi {
  private readonly http = inject(HttpClient);
  private readonly tournamentUrl = "http://localhost:8056/tournaments";
  private readonly matchUrl = "http://localhost:8057/matches";
  private readonly participationUrl = "http://localhost:8057/participations";
  private readonly teamUrl = "http://localhost:8054/team";

  tournaments(): Observable<unknown[]> {
    return this.http.get<unknown[]>(this.tournamentUrl);
  }
  updateTournament(id: string, request: unknown): Observable<unknown> {
    return this.http.put(`${this.tournamentUrl}/${encodeURIComponent(id)}`, request);
  }
  cancelTournament(id: string): Observable<unknown> {
    return this.http.patch(`${this.tournamentUrl}/${encodeURIComponent(id)}/cancel`, {});
  }
  stadiums(): Observable<any> {
    return this.http.get("http://localhost:8059/stadiums", { params: { page: 0, size: 100 } });
  }
  referees(): Observable<any> {
    return this.http.get("http://localhost:8100/referee", { params: { page: 0, size: 100 } });
  }
  tournament(id: string): Observable<unknown> {
    return this.http.get<unknown>(`${this.tournamentUrl}/${encodeURIComponent(id)}`);
  }
  createTournament(request: unknown): Observable<unknown> {
    return this.http.post(this.tournamentUrl, request);
  }
  assignTeam(tournamentId: string, teamId: string): Observable<unknown> {
    return this.http.post(
      `${this.tournamentUrl}/${encodeURIComponent(tournamentId)}/teams/${encodeURIComponent(teamId)}`,
      {},
    );
  }
  searchTeams(params: Record<string, string | number>): Observable<unknown> {
    return this.http.get(`${this.tournamentUrl}/teams/search`, { params: params as any });
  }
  generateDraw(tournamentId: string, request: FixtureGenerationRequest): Observable<unknown> {
    return this.http.post(
      `${this.tournamentUrl}/${encodeURIComponent(tournamentId)}/orchestration/fixtures`,
      request,
    );
  }
  fixtures(tournamentId: string): Observable<unknown[]> {
    return this.http.get<unknown[]>(
      `${this.matchUrl}/tournament/${encodeURIComponent(tournamentId)}/details`,
    );
  }
  assignReferee(matchId: string, refereeId: string): Observable<unknown> {
    return this.http.patch(
      `${this.matchUrl}/${encodeURIComponent(matchId)}/referee/${encodeURIComponent(refereeId)}`,
      {},
    );
  }
  matchParticipations(matchId: string): Observable<unknown[]> {
    return this.http.get<unknown[]>(
      `${this.participationUrl}/match/${encodeURIComponent(matchId)}/details`,
    );
  }
  team(teamId: string): Observable<unknown> {
    return this.http.get(`${this.teamUrl}/${encodeURIComponent(teamId)}`);
  }
}
