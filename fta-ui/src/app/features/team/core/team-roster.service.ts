import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { TeamOption, TeamPage, TeamRosterResponse } from "./team-roster.models";
import { API_CONFIG } from "../../../shared/config/api.config";

@Injectable({ providedIn: "root" })
export class TeamRosterService {
  private readonly http = inject(HttpClient);
  private readonly teamUrl = API_CONFIG.services.team;

  getTeams(): Observable<TeamPage<TeamOption>> {
    return this.http.get<TeamPage<TeamOption>>(
      `${this.teamUrl}?page=0&size=100&sort=name,asc`,
    );
  }

  getRoster(teamId: string): Observable<TeamRosterResponse> {
    return this.http.get<TeamRosterResponse>(
      `${this.teamUrl}/${encodeURIComponent(teamId)}/roster`,
    );
  }
}
