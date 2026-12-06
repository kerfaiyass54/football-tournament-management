import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { TournamentDashboardResponse } from "./team-tournament.models";
import { API_CONFIG } from "../../../shared/config/api.config";

@Injectable({ providedIn: "root" })
export class TeamTournamentService {
  private readonly http = inject(HttpClient);
  private readonly tournamentUrl = API_CONFIG.services.tournament;

  getDashboard(): Observable<TournamentDashboardResponse> {
    return this.http.get<TournamentDashboardResponse>(
      `${this.tournamentUrl}/dashboard`,
    );
  }
}
