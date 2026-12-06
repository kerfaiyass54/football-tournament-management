import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { API_CONFIG } from "../../../shared/config/api.config";
export interface ManagerDetailsResponse { id: string; name: string; yearOfBirth: number; nationality: string; status: string; careerStatus: string; teamNames: string[]; }
export interface ManagerTeamWorkspace { teamId: string; teamName: string; city: string; players: { id: string; name: string; number: number; position: string; age: number; nationality: string; situation: string; ability: number }[]; }
export interface TeamLineupResponse { teamId: string; teamName: string; matchId: string; formation: string; startingPlayers: { id: string; name: string; number: number; position: string }[]; benchPlayers: { id: string; name: string; number: number; position: string }[]; updatedAt: string; }
@Injectable({ providedIn: "root" })
export class ManagerWorkspaceApi {
  private readonly http = inject(HttpClient);
  private readonly managerUrl = API_CONFIG.services.manager;
  private readonly teamUrl = API_CONFIG.services.team;
  private readonly trainUrl = API_CONFIG.services.training;
  private readonly tournamentUrl = API_CONFIG.services.tournament;
  private readonly matchUrl = API_CONFIG.services.match;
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
  fields(): Observable<any[]> { return this.http.get<any[]>(`${API_CONFIG.services.training}/fields`); }
  lineup(teamId: string, matchId: string): Observable<TeamLineupResponse> { return this.http.get<TeamLineupResponse>(`${API_CONFIG.services.team}/${encodeURIComponent(teamId)}/matches/${encodeURIComponent(matchId)}/lineup`); }
  saveLineup(teamId: string, matchId: string, request: { formation: string; startingPlayerIds: string[]; benchPlayerIds: string[] }): Observable<TeamLineupResponse> { return this.http.put<TeamLineupResponse>(`${API_CONFIG.services.team}/${encodeURIComponent(teamId)}/matches/${encodeURIComponent(matchId)}/lineup`, request); }
  releasePlayer(playerId: string): Observable<void> { return this.http.patch<void>(`${API_CONFIG.services.player}/${encodeURIComponent(playerId)}/release`, {}); }
  respondToOffer(managerId: string, offerId: string, decision: "ACCEPTED" | "REJECTED"): Observable<unknown> { return this.http.patch(`${this.managerUrl}/offers/${encodeURIComponent(offerId)}/managers/${encodeURIComponent(managerId)}/decision`, {}, { params: new HttpParams().set("decision", decision) }); }
  assignTraining(training: unknown): Observable<unknown> { return this.http.post(`${this.trainUrl}/trainings`, training); }
}
