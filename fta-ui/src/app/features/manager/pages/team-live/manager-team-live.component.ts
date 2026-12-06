import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { forkJoin, of } from "rxjs";
import { catchError } from "rxjs/operators";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { ManagerTeamWorkspace, ManagerWorkspaceApi } from "../../core/manager-workspace.api";

@Component({
  selector: "app-manager-team-live",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./manager-team-live.component.html",
  styleUrl: "./manager-team-live.component.css",
})
export class ManagerTeamLiveComponent implements OnInit {
  private readonly api = inject(ManagerWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);
  teams: ManagerTeamWorkspace[] = [];
  analyticsByTeam: Record<string, any> = {};
  loading = false;
  analyticsLoading = false;
  error = "";

  ngOnInit(): void {
    const managerId = this.actorIdentity.resolve("manager", this.route.snapshot.queryParamMap.get("managerId"));
    if (!managerId) {
      this.error = "No manager identity is configured. Set managerId in the actor configuration or pass it in the URL.";
      return;
    }
    this.loading = true;
    this.api.teamsForManager(managerId).subscribe({
      next: (teams) => {
        this.teams = teams ?? [];
        this.loading = false;
        this.loadPythonAnalytics();
      },
      error: () => {
        this.loading = false;
        this.error = "Assigned team details could not be loaded.";
      },
    });
  }

  private loadPythonAnalytics(): void {
    if (!this.teams.length) return;
    this.analyticsLoading = true;
    forkJoin(this.teams.map((team) =>
      this.api.teamStatistics(team.teamId).pipe(catchError(() => of(null))),
    )).subscribe((results) => {
      this.analyticsByTeam = {};
      results.forEach((result, index) => {
        if (result) this.analyticsByTeam[this.teams[index].teamId] = result;
      });
      this.analyticsLoading = false;
    });
  }

  analyticsFor(team: ManagerTeamWorkspace): any | null {
    return this.analyticsByTeam[team.teamId] ?? null;
  }

  positions(team: ManagerTeamWorkspace): { name: string; count: number }[] {
    const counts = new Map<string, number>();
    for (const player of team.players) {
      const position = player.position || "Unspecified";
      counts.set(position, (counts.get(position) ?? 0) + 1);
    }
    return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
  }

  averageAbility(team: ManagerTeamWorkspace): string {
    const values = team.players.map((player) => player.ability).filter((value): value is number => typeof value === "number");
    return values.length ? (values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(1) : "—";
  }
}
