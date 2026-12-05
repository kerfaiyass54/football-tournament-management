import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
export interface ManagerDetailsResponse { id: string; name: string; yearOfBirth: number; nationality: string; status: string; careerStatus: string; teamNames: string[]; }
@Injectable({ providedIn: "root" })
export class ManagerWorkspaceApi {
  private readonly http = inject(HttpClient);
  private readonly managerUrl = "http://localhost:8052/manager";
  private readonly teamUrl = "http://localhost:8054/team";
  private readonly trainUrl = "http://localhost:8040";
  private readonly tournamentUrl = "http://localhost:8056/tournaments";
  private readonly matchUrl = "http://localhost:8057";
  details(id: string): Observable<ManagerDetailsResponse> { return this.http.get<ManagerDetailsResponse>(`${this.managerUrl}/${encodeURIComponent(id)}/details`); }
  offers(id: string): Observable<unknown[]> { return this.http.get<unknown[]>(`${this.managerUrl}/offers/managers/${encodeURIComponent(id)}`); }
  career(id: string): Observable<unknown[]> { return this.http.get<unknown[]>(`${this.managerUrl}/careers/managers/${encodeURIComponent(id)}/history`); }
  renewalRequests(id: string): Observable<unknown[]> { return this.http.get<unknown[]>(`${this.managerUrl}/careers/managers/${encodeURIComponent(id)}`); }
  acceptRenewal(managerId: string, careerId: string): Observable<unknown> { return this.http.patch(`${this.managerUrl}/careers/${encodeURIComponent(careerId)}/managers/${encodeURIComponent(managerId)}/status`, {}, { params: new HttpParams().set("status", "ACCEPTED") }); }
  team(id: string): Observable<unknown> { return this.http.get<unknown>(`${this.teamUrl}/${encodeURIComponent(id)}`); }
  squad(id: string): Observable<unknown> { return this.http.get<unknown>(`${this.teamUrl}/${encodeURIComponent(id)}/roster`); }
  tournaments(): Observable<unknown[]> { return this.http.get<unknown[]>(this.tournamentUrl); }
  trainings(teamId: string): Observable<unknown[]> { return this.http.get<unknown[]>(`${this.trainUrl}/trainings/teams/${encodeURIComponent(teamId)}`); }
  schedule(teamId: string): Observable<unknown[]> { return this.http.get<unknown[]>(`${this.matchUrl}/matches/team/${encodeURIComponent(teamId)}`); }
  respondToOffer(managerId: string, offerId: string, decision: "ACCEPTED" | "REJECTED"): Observable<unknown> { return this.http.patch(`${this.managerUrl}/offers/${encodeURIComponent(offerId)}/managers/${encodeURIComponent(managerId)}/decision`, {}, { params: new HttpParams().set("decision", decision) }); }
  assignTraining(training: unknown): Observable<unknown> { return this.http.post(`${this.trainUrl}/trainings`, training); }
}
