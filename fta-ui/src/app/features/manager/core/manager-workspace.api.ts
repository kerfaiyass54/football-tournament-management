import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
export interface ManagerDetailsResponse { id: string; name: string; yearOfBirth: number | null; nationality: string; status: string; careerStatus: string; teamNames: string[]; }
export interface ManagerTeamWorkspace { teamId: string; teamName: string; city: string; players: { id: string; name: string; number: number | null; position: string; age: number | null; nationality: string; situation: string; ability: number | null }[]; }
export interface TeamLineupResponse { teamId: string; teamName: string; matchId: string; formation: string; startingPlayers: { id: string; name: string; number: number; position: string }[]; benchPlayers: { id: string; name: string; number: number; position: string }[]; updatedAt: string; }
@Injectable({ providedIn: "root" })
export class ManagerWorkspaceApi {
  private readonly http = inject(HttpClient);
  private readonly managerUrl = "http://localhost:8052/manager";
  private readonly teamUrl = "http://localhost:8054/team";
  private readonly trainUrl = "http://localhost:8040";
  private readonly tournamentUrl = "http://localhost:8056/tournaments";
  private readonly matchUrl = "http://localhost:8057";
  details(id: string): Observable<ManagerDetailsResponse> { return this.http.get<ManagerDetailsResponse>(`${this.managerUrl}/${encodeURIComponent(id)}/details`); }
  teamsForManager(id: string): Observable<ManagerTeamWorkspace[]> { return this.http.get<ManagerTeamWorkspace[]>(`${this.managerUrl}/${encodeURIComponent(id)}/teams`); }
  offers(id: string): Observable<unknown[]> { return this.http.get<unknown[]>(`${this.managerUrl}/offers/managers/${encodeURIComponent(id)}`); }
  career(id: string): Observable<unknown[]> { return this.http.get<unknown[]>(`${this.managerUrl}/careers/managers/${encodeURIComponent(id)}/history`); }
  renewalRequests(id: string): Observable<unknown[]> { return this.http.get<unknown[]>(`${this.managerUrl}/careers/managers/${encodeURIComponent(id)}`); }
  acceptRenewal(managerId: string, careerId: string): Observable<unknown> { return this.http.patch(`${this.managerUrl}/careers/${encodeURIComponent(careerId)}/managers/${encodeURIComponent(managerId)}/status`, {}, { params: new HttpParams().set("status", "ACCEPTED") }); }
  team(id: string): Observable<unknown> { return this.http.get<unknown>(`${this.teamUrl}/${encodeURIComponent(id)}`); }
  squad(id: string): Observable<unknown> { return this.http.get<unknown>(`${this.teamUrl}/${encodeURIComponent(id)}/roster`); }
  tournaments(): Observable<unknown[]> { return this.http.get<unknown[]>(this.tournamentUrl); }
  trainings(teamId: string): Observable<unknown[]> { return this.http.get<unknown[]>(`${this.trainUrl}/trainings/teams/${encodeURIComponent(teamId)}`); }
  schedule(teamId: string): Observable<any[]> { return this.http.get<any[]>(`${this.matchUrl}/matches/team/${encodeURIComponent(teamId)}/details`); }
  fields(): Observable<any[]> { return this.http.get<any[]>("http://localhost:8040/fields"); }
  lineup(teamId: string, matchId: string): Observable<TeamLineupResponse> { return this.http.get<TeamLineupResponse>(`http://localhost:8054/team/${encodeURIComponent(teamId)}/matches/${encodeURIComponent(matchId)}/lineup`); }
  saveLineup(teamId: string, matchId: string, request: { formation: string; startingPlayerIds: string[]; benchPlayerIds: string[] }): Observable<TeamLineupResponse> { return this.http.put<TeamLineupResponse>(`http://localhost:8054/team/${encodeURIComponent(teamId)}/matches/${encodeURIComponent(matchId)}/lineup`, request); }
  releasePlayer(playerId: string): Observable<void> { return this.http.patch<void>(`http://localhost:8051/player/${encodeURIComponent(playerId)}/release`, {}); }
  respondToOffer(managerId: string, offerId: string, decision: "ACCEPTED" | "REJECTED"): Observable<unknown> { return this.http.patch(`${this.managerUrl}/offers/${encodeURIComponent(offerId)}/managers/${encodeURIComponent(managerId)}/decision`, {}, { params: new HttpParams().set("decision", decision) }); }
  assignTraining(training: unknown): Observable<unknown> { return this.http.post(`${this.trainUrl}/trainings`, training); }
}
