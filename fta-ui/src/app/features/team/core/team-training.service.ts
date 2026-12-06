import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import {
  TeamOption,
  TeamPage,
  TeamTrainingSession,
  TeamTrainingStatistics,
} from "./team-training.models";
import { API_CONFIG } from "../../../shared/config/api.config";

@Injectable({ providedIn: "root" })
export class TeamTrainingService {
  private readonly http = inject(HttpClient);
  private readonly teamUrl = API_CONFIG.services.team;

  getTeams(): Observable<TeamPage<TeamOption>> {
    return this.http.get<TeamPage<TeamOption>>(
      `${this.teamUrl}?page=0&size=100&sort=name,asc`,
    );
  }

  getSessions(
    teamId: string,
    page = 0,
    size = 3,
    search = "",
  ): Observable<TeamPage<TeamTrainingSession>> {
    const params = new HttpParams()
      .set("page", page)
      .set("size", size)
      .set("search", search);
    return this.http.get<TeamPage<TeamTrainingSession>>(
      `${this.teamUrl}/${encodeURIComponent(teamId)}/trainings`,
      { params },
    );
  }

  getStatistics(teamId: string): Observable<TeamTrainingStatistics> {
    return this.http.get<TeamTrainingStatistics>(
      `${this.teamUrl}/${encodeURIComponent(teamId)}/trainings/statistics`,
    );
  }
}
