import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { forkJoin } from "rxjs";
import { ManagerTeamWorkspace, ManagerWorkspaceApi } from "../../core/manager-workspace.api";

interface TournamentRow { id: string; name: string; format: string; dateStart: string; dateEnd: string; status: string; teamCount: number; }

@Component({
  selector: "app-manager-tournaments-live",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./manager-tournaments-live.component.html",
  styleUrl: "./manager-tournaments-live.component.css",
})
export class ManagerTournamentsLiveComponent implements OnInit {
  private readonly api = inject(ManagerWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);
  teams: ManagerTeamWorkspace[] = [];
  selectedTeamId = "";
  tournaments: TournamentRow[] = [];
  loading = false;
  error = "";
  filter = "ALL";

  ngOnInit(): void {
    const managerId = this.actorIdentity.resolve("manager", this.route.snapshot.queryParamMap.get("managerId"));
    if (!managerId) { this.error = "Open this page with a managerId query parameter."; return; }
    this.loading = true;
    forkJoin({ teams: this.api.teamsForManager(managerId), tournaments: this.api.tournaments() }).subscribe({
      next: ({ teams, tournaments }) => {
        this.teams = teams ?? [];
        this.selectedTeamId = this.teams[0]?.teamId ?? "";
        const rows = tournaments as any[];
        this.tournaments = (rows ?? []).filter((row) => Array.isArray(row.teamIds) && row.teamIds.includes(this.selectedTeamId)).map((row) => ({
          id: String(row.id), name: row.name, format: row.format, dateStart: row.dateStart,
          dateEnd: row.dateEnd, status: row.status, teamCount: row.teamIds.length,
        }));
        this.loading = false;
      },
      error: () => { this.loading = false; this.error = "Team tournament participation could not be loaded."; },
    });
  }

  selectTeam(teamId: string): void {
    this.selectedTeamId = teamId;
    this.loadForTeam();
  }
  private loadForTeam(): void {
    this.loading = true;
    this.api.tournaments().subscribe({
      next: (rows) => {
        this.tournaments = (rows as any[] ?? []).filter((row) => Array.isArray(row.teamIds) && row.teamIds.includes(this.selectedTeamId)).map((row) => ({
          id: String(row.id), name: row.name, format: row.format, dateStart: row.dateStart,
          dateEnd: row.dateEnd, status: row.status, teamCount: row.teamIds.length,
        }));
        this.loading = false;
      },
      error: () => { this.loading = false; this.error = "Tournament list could not be refreshed."; },
    });
  }
  get filtered(): TournamentRow[] { return this.tournaments.filter((item) => this.filter === "ALL" || item.status === this.filter); }
}
