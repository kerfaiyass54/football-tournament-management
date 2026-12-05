import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import {
  TeamOption,
  TeamPage,
  TeamScheduleResponse,
  TeamStatistics,
} from "./team-schedule.models";

@Injectable({ providedIn: "root" })
export class TeamScheduleService {
  private readonly http = inject(HttpClient);
  private readonly teamUrl = "http://localhost:8054/team";

  getTeams(): Observable<TeamPage<TeamOption>> {
    return this.http.get<TeamPage<TeamOption>>(
      `${this.teamUrl}?page=0&size=100&sort=name,asc`,
    );
  }

  getStatistics(teamId: string): Observable<TeamStatistics> {
    return this.http.get<TeamStatistics>(
      `${this.teamUrl}/${encodeURIComponent(teamId)}/statistics`,
    );
  }

  getSchedule(
    teamId: string,
    from: string,
    to: string,
  ): Observable<TeamScheduleResponse> {
    return this.http.get<TeamScheduleResponse>(
      `${this.teamUrl}/${encodeURIComponent(teamId)}/schedule`,
      { params: { from, to } },
    );
  }
}
