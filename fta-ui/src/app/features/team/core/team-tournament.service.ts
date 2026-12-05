import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { TournamentDashboardResponse } from "./team-tournament.models";

@Injectable({ providedIn: "root" })
export class TeamTournamentService {
  private readonly http = inject(HttpClient);
  private readonly tournamentUrl = "http://localhost:8056/tournaments";

  getDashboard(): Observable<TournamentDashboardResponse> {
    return this.http.get<TournamentDashboardResponse>(
      `${this.tournamentUrl}/dashboard`,
    );
  }
}
