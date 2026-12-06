import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { API_CONFIG } from "../../../shared/config/api.config";

export interface ManagerDetailsResponse {
  id: string;
  name: string;
  yearOfBirth: number;
  nationality: string;
  status: string;
}

export interface ManagerTeamWorkspace {
  teamId: string;
  teamName: string;
  city: string;
  players: {
    id: string;
    name: string;
    number: number;
    position: string;
    age: number;
    nationality: string;
    situation: string;
    ability: number;
  }[];
}

export interface TeamLineupResponse {
  teamId: string;
  teamName: string;
  matchId: string;
  formation: string;
  startingPlayers: { id: string; name: string; number: number; position: string }[];
  benchPlayers: { id: string; name: string; number: number; position: string }[];
  updatedAt: string;
}

@Injectable({ providedIn: "root" })
export class ManagerWorkspaceApi {
  private readonly http = inject(HttpClient);
  private readonly managerUrl = API_CONFIG.services.manager;
  private readonly teamUrl = API_CONFIG.services.team;
  private readonly trainUrl = API_CONFIG.services.training;
  private readonly tournamentUrl = API_CONFIG.services.tournament;
  private readonly matchUrl = API_CONFIG.services.match;

  details(id: string): Observable<ManagerDetailsResponse> {
    return this.http.get<ManagerDetailsResponse>(`${this.managerUrl}/${encodeURIComponent(id)}`);
  }
  teamsForManager(id: string): Observable<ManagerTeamWorkspace[]> {
    return this.http.get<ManagerTeamWorkspace[]>(`${this.managerUrl}/${encodeURIComponent(id)}/teams`);
  }
  career(id: string): Observable<unknown[]> {
    return this.http.get<unknown[]>(`${this.managerUrl}/careers/managers/${encodeURIComponent(id)}/history`);
  }
  renewalRequests(id: string): Observable<unknown[]> {
    return this.http.get<unknown[]>(`${this.managerUrl}/careers/managers/${encodeURIComponent(id)}`);
  }
  decideCareer(managerId: string, careerId: string, status: "ACCEPTED" | "REFUSED"): Observable<unknown> {
    return this.http.patch(
      `${this.managerUrl}/careers/${encodeURIComponent(careerId)}/managers/${encodeURIComponent(managerId)}/status`,
      {},
      { params: new HttpParams().set("status", status) },
    );
  }
  team(id: string): Observable<unknown> {
    return this.http.get<unknown>(`${this.teamUrl}/${encodeURIComponent(id)}`);
  }
  teamDetails(id: string): Observable<unknown> {
    return this.http.get<unknown>(`${this.teamUrl}/${encodeURIComponent(id)}/details`);
  }
  squad(id: string): Observable<unknown> {
    return this.http.get<unknown>(`${this.teamUrl}/${encodeURIComponent(id)}/roster`);
  }
  tournaments(): Observable<unknown[]> {
    return this.http.get<unknown[]>(this.tournamentUrl);
  }
  trainings(teamId: string): Observable<unknown> {
    return this.http.get<unknown>(`${this.teamUrl}/${encodeURIComponent(teamId)}/trainings`, {
      params: new HttpParams().set("page", 0).set("size", 100),
    });
  }
  schedule(teamId: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.matchUrl}/matches/team/${encodeURIComponent(teamId)}/details`);
  }
  fields(): Observable<any[]> {
    return this.http.get<any[]>(`${this.trainUrl}/fields`);
  }
  lineup(teamId: string, matchId: string): Observable<TeamLineupResponse> {
    return this.http.get<TeamLineupResponse>(
      `${this.teamUrl}/${encodeURIComponent(teamId)}/matches/${encodeURIComponent(matchId)}/lineup`,
    );
  }
  saveLineup(
    teamId: string,
    matchId: string,
    request: { formation: string; startingPlayerIds: string[]; benchPlayerIds: string[] },
  ): Observable<TeamLineupResponse> {
    return this.http.put<TeamLineupResponse>(
      `${this.teamUrl}/${encodeURIComponent(teamId)}/matches/${encodeURIComponent(matchId)}/lineup`,
      request,
    );
  }
  releasePlayer(playerId: string): Observable<void> {
    return this.http.patch<void>(`${API_CONFIG.services.player}/${encodeURIComponent(playerId)}/release`, {});
  }
  assignTraining(training: unknown): Observable<unknown> {
    return this.http.post(`${this.trainUrl}/trainings`, training);
  }
  transfersForTeam(teamId: string): Observable<any> {
    return this.http.get<any>(`${API_CONFIG.services.transfers}/teams/${encodeURIComponent(teamId)}`, {
      params: new HttpParams().set("page", 0).set("size", 50),
    });
  }
  currentInjuries(teamId: string): Observable<any[]> {
    return this.http.get<any[]>(`${API_CONFIG.services.injury}/teams/${encodeURIComponent(teamId)}/current`);
  }
  teamStatistics(teamId: string): Observable<any> {
    return this.http.get<any>(`${API_CONFIG.services.teamStatistics}/teams/${encodeURIComponent(teamId)}/statistics`);
  }
  playerDetails(playerId: string): Observable<any> {
    return this.http.get<any>(`${API_CONFIG.services.player}/${encodeURIComponent(playerId)}`);
  }
}
