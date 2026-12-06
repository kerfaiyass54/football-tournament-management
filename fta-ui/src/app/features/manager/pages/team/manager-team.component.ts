import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { forkJoin, of } from "rxjs";
import { catchError } from "rxjs/operators";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { ManagerWorkspaceApi } from "../../core/manager-workspace.api";

@Component({
  selector: "app-manager-team",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./manager-team.component.html",
  styleUrl: "./manager-team.component.css",
})
export class ManagerTeamComponent implements OnInit {
  private readonly api = inject(ManagerWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly identity = inject(ActorIdentityService);
  loading = false;
  error = "";
  team = {
    id: "", name: "Team not assigned", shortName: "—", city: "—", country: "Not provided",
    founded: 0, stadium: "Not assigned", squadSize: 0, position: 0, status: "Unknown",
  };

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const managerId = this.identity.resolve("manager", params.get("managerId"));
      this.load(managerId);
    });
  }

  private load(managerId: string): void {
    this.loading = true;
    this.error = "";
    this.api.teamsForManager(managerId).subscribe({
      next: (assignments) => {
        if (!assignments?.length) {
          this.team = { ...this.team, name: "No team assigned" };
          this.loading = false;
          return;
        }
        const teamId = assignments[0].teamId;
        this.api.teamDetails(teamId).pipe(catchError(() => of(null))).subscribe({
          next: (response) => {
            const row = response?.team;
            if (!row) {
              this.error = "Team details are not available from the Team service.";
              this.loading = false;
              return;
            }
            this.team = {
              id: String(row.id ?? teamId),
              name: row.name ?? "Unnamed team",
              shortName: String(row.name ?? "—").split(/\s+/).map((part: string) => part[0] ?? "").join("").slice(0, 4).toUpperCase(),
              city: row.city ?? "—",
              country: "Not provided by Team service",
              founded: Number(row.establishYear ?? 0),
              stadium: row.stadiumName ?? "Not assigned",
              squadSize: Array.isArray(row.playerNames) ? row.playerNames.length : 0,
              position: Number(row.ranking ?? 0),
              status: String(row.status ?? "Unknown"),
            };
            this.loading = false;
          },
          error: () => { this.loading = false; this.error = "Team details could not be loaded."; },
        });
      },
      error: () => { this.loading = false; this.error = "The manager's team assignments could not be loaded."; },
    });
  }
}
