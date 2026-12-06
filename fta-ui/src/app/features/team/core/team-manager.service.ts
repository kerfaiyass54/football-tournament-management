import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import {
  TeamManagerInfoResponse,
  TeamOption,
  TeamPage,
} from "./team-manager.models";
import { API_CONFIG } from "../../../shared/config/api.config";

@Injectable({ providedIn: "root" })
export class TeamManagerService {
  private readonly http = inject(HttpClient);
  private readonly teamUrl = API_CONFIG.services.team;

  getTeams(): Observable<TeamPage<TeamOption>> {
    return this.http.get<TeamPage<TeamOption>>(
      `${this.teamUrl}?page=0&size=100&sort=name,asc`,
    );
  }

  getManagers(teamId: string): Observable<TeamManagerInfoResponse> {
    return this.http.get<TeamManagerInfoResponse>(
      `${this.teamUrl}/${encodeURIComponent(teamId)}/managers`,
    );
  }
}
