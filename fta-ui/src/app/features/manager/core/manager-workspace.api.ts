import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";

export interface ManagerDetailsResponse {
  id: string;
  name: string;
  yearOfBirth: number;
  nationality: string;
  status: string;
  careerStatus: string;
  teamNames: string[];
}

@Injectable({ providedIn: "root" })
export class ManagerWorkspaceApi {
  private readonly http = inject(HttpClient);
  private readonly managerUrl = "http://localhost:8052/manager";
  private readonly teamUrl = "http://localhost:8054/team";
  private readonly trainUrl = "http://localhost:8040";
  private readonly tournamentUrl = "http://localhost:8056/tournaments";
  private readonly matchUrl = "http://localhost:8057";

  details(managerId: string): Observable<ManagerDetailsResponse> {
    return this.http.get<ManagerDetailsResponse>(
      `${this.managerUrl}/${encodeURIComponent(managerId)}/details`,
    );
  }
  offers(managerId: string): Observable<unknown[]> {
    return this.http.get<unknown[]>(
      `${this.managerUrl}/offers/managers/${encodeURIComponent(managerId)}`,
    );
  }
  career(managerId: string): Observable<unknown[]> {
    return this.http.get<unknown[]>(
      `${this.managerUrl}/careers/managers/${encodeURIComponent(managerId)}/history`,
    );
  }
  team(teamId: string): Observable<unknown> {
    return this.http.get<unknown>(`${this.teamUrl}/${encodeURIComponent(teamId)}`);
  }
  squad(teamId: string): Observable<unknown> {
    return this.http.get<unknown>(
      `${this.teamUrl}/${encodeURIComponent(teamId)}/roster`,
    );
  }
  tournaments(): Observable<unknown[]> {
    return this.http.get<unknown[]>(this.tournamentUrl);
  }
  trainings(teamId: string): Observable<unknown[]> {
    return this.http.get<unknown[]>(
      `${this.trainUrl}/trainings/teams/${encodeURIComponent(teamId)}`,
    );
  }
  schedule(teamId: string): Observable<unknown[]> {
    return this.http.get<unknown[]>(
      `${this.matchUrl}/matches/teams/${encodeURIComponent(teamId)}`,
    );
  }
  respondToOffer(managerId: string, offerId: string, decision: "ACCEPTED" | "REJECTED"): Observable<unknown> {
    const params = new HttpParams().set("decision", decision);
    return this.http.patch(
      `${this.managerUrl}/offers/${encodeURIComponent(offerId)}/managers/${encodeURIComponent(managerId)}/decision`,
      {},
      { params },
    );
  }
  assignTraining(training: unknown): Observable<unknown> {
    return this.http.post(`${this.trainUrl}/trainings`, training);
  }
}
