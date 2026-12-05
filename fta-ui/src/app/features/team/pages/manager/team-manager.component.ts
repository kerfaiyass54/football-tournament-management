import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { RevealDirective } from "../../shared/reveal.directive";
import { TeamManagerService } from "../../core/team-manager.service";
import {
  ManagerSummary,
  TeamManagerInfoResponse,
  TeamOption,
} from "../../core/team-manager.models";

@Component({
  selector: "app-team-manager",
  standalone: true,
  imports: [CommonModule, FormsModule, RevealDirective],
  templateUrl: "./team-manager.component.html",
  styleUrl: "./team-manager.component.css",
})
export class TeamManagerComponent implements OnInit {
  private readonly managerService = inject(TeamManagerService);
  private readonly route = inject(ActivatedRoute);
  teams: TeamOption[] = [];
  selectedTeamId = "";
  data: TeamManagerInfoResponse | null = null;
  loading = true;
  loadingManagers = false;
  error = "";

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => this.loadTeams(params.get("id")));
  }

  private loadTeams(routeTeamId: string | null): void {
    this.loading = true;
    this.error = "";
    this.managerService.getTeams().subscribe({
      next: (page) => {
        this.teams = page.content ?? [];
        this.loading = false;
        const selected =
          routeTeamId && this.teams.some((team) => team.id === routeTeamId)
            ? routeTeamId
            : (this.teams[0]?.id ?? "");
        if (selected) this.selectTeam(selected);
        else this.error = "No teams are available yet.";
      },
      error: () => {
        this.loading = false;
        this.error = "Unable to load teams. Check the Team service connection.";
      },
    });
  }

  selectTeam(teamId: string): void {
    if (!teamId) return;
    this.selectedTeamId = teamId;
    this.loadingManagers = true;
    this.error = "";
    this.data = null;
    this.managerService.getManagers(teamId).subscribe({
      next: (data) => {
        this.data = data;
        this.loadingManagers = false;
      },
      error: () => {
        this.loadingManagers = false;
        this.error = "Unable to load manager information for this team.";
      },
    });
  }

  initials(name: string): string {
    return name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }

  managerStatus(manager: ManagerSummary): string {
    return manager.status.replace(/_/g, " ");
  }
  get currentManagers(): ManagerSummary[] {
    return this.data?.managers ?? [];
  }
}
