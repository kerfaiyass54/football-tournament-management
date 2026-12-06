import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import {
import { API_CONFIG } from "../../../shared/config/api.config";
  TeamDetailsResponse,
  TeamPage,
  TeamSummary,
} from "./team-details.models";

@Injectable({ providedIn: "root" })
export class TeamDetailsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = API_CONFIG.services.team;

  getTeams(): Observable<TeamPage<TeamSummary>> {
    return this.http.get<TeamPage<TeamSummary>>(
      `${this.baseUrl}?page=0&size=100&sort=name,asc`,
    );
  }

  getDetails(teamId: string): Observable<TeamDetailsResponse> {
    return this.http.get<TeamDetailsResponse>(
      `${this.baseUrl}/${encodeURIComponent(teamId)}/details`,
    );
  }
}
