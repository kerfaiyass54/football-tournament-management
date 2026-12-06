import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import {
  TeamDetailsResponse,
  TeamPage,
  TeamSelectionOption,
  TeamSummary,
} from "./team-details.models";
import { API_CONFIG } from "../../../shared/config/api.config";

@Injectable({ providedIn: "root" })
export class TeamDetailsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = API_CONFIG.services.team;

  getTeams(): Observable<TeamPage<TeamSelectionOption>> {
    return this.http.get<TeamPage<TeamSelectionOption>>(
      `${this.baseUrl}?page=0&size=100&sort=name,asc`,
    );
  }

  getDetails(teamId: string): Observable<TeamDetailsResponse> {
    return this.http.get<TeamDetailsResponse>(
      `${this.baseUrl}/${encodeURIComponent(teamId)}/details`,
    );
  }
}
