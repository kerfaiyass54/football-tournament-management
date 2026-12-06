import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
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
  private readonly actorIdentity = inject(ActorIdentityService);
  teams: ManagerTeamWorkspace[] = [];
  loading = false;
  error = "";
  ngOnInit(): void {
    const managerId = this.actorIdentity.resolve("manager", this.actorIdentity.resolve("manager", this.route.snapshot.queryParamMap.get("managerId")));
    if (!managerId) { this.error = "Open team information with a managerId query parameter."; return; }
    this.loading = true;
    this.api.teamsForManager(managerId).subscribe({
      next: (teams) => { this.teams = teams ?? []; this.loading = false; },
      error: () => { this.loading = false; this.error = "Assigned team details could not be loaded."; },
    });
  }
  positions(team: ManagerTeamWorkspace): { name: string; count: number }[] {
    const counts = new Map<string, number>();
    for (const player of team.players) counts.set(player.position || "Unspecified", (counts.get(player.position || "Unspecified") ?? 0) + 1);
    return [...counts].map(([name, count]) => ({ name, count })).sort((a,b) => b.count-a.count);
  }
  averageAbility(team: ManagerTeamWorkspace): string {
    const values = team.players.map((player) => player.ability).filter((value): value is number => typeof value === "number");
    return values.length ? (values.reduce((sum,value) => sum+value,0)/values.length).toFixed(1) : "—";
  }
}
