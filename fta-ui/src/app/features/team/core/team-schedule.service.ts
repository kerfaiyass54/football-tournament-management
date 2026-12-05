import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import {
  TeamOption,
  TeamPage,
  TeamScheduleResponse,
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

  getSchedule(
    teamId: string,
    from: string,
    to: string,
  ): Observable<TeamScheduleResponse> {
    const params = new URLSearchParams({ from, to });
    return this.http.get<TeamScheduleResponse>(
      `${this.teamUrl}/${encodeURIComponent(teamId)}/schedule?${params.toString()}`,
    );
  }
}
