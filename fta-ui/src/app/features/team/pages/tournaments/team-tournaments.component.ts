import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { RevealDirective } from "../../shared/reveal.directive";
import { TeamTournamentService } from "../../core/team-tournament.service";
import { TeamDetailsService } from "../../core/team-details.service";
import { TeamSelectionOption } from "../../core/team-details.models";
import { forkJoin } from "rxjs";
import {
  TournamentDashboardItem,
  TournamentDashboardResponse,
  TournamentTeamStatistics,
} from "../../core/team-tournament.models";

@Component({
  selector: "app-team-tournaments",
  standalone: true,
  imports: [CommonModule, FormsModule, RevealDirective, RouterLink],
  templateUrl: "./team-tournaments.component.html",
  styleUrl: "./team-tournaments.component.css",
})
export class TeamTournamentsComponent implements OnInit {
  private readonly tournamentService = inject(TeamTournamentService);
  private readonly detailsService = inject(TeamDetailsService);
  teams: TeamSelectionOption[] = [];
  selectedTeamId = "";
  participatedTournamentIds = new Set<string>();
  data: TournamentDashboardResponse | null = null;
  loading = true;
  error = "";
  search = "";

  ngOnInit(): void {
    this.detailsService.getTeams().subscribe({
      next: page => {
        this.teams = page.content ?? [];
        if (this.teams[0]) this.selectTeam(this.teams[0].id);
        else { this.loading = false; this.error = "No teams are available."; }
      },
      error: () => { this.loading = false; this.error = "Unable to load teams."; }
    });
  }

  selectTeam(teamId: string): void {
    if (!teamId) return;
    this.selectedTeamId = teamId;
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.error = "";
    forkJoin({ dashboard: this.tournamentService.getDashboard(), details: this.detailsService.getDetails(this.selectedTeamId) }).subscribe({
      next: ({ dashboard, details }) => {
        this.data = dashboard;
        this.participatedTournamentIds = new Set((details.tournaments ?? []).map(item => item.id));
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = "Unable to load this team’s tournament participation. Check Team and Tournament services.";
      },
    });
  }

  matchesSearch(tournament: TournamentDashboardItem): boolean {
    const query = this.search.trim().toLowerCase();
    return (
      !query ||
      tournament.name.toLowerCase().includes(query) ||
      tournament.type.toLowerCase().includes(query) ||
      tournament.format.toLowerCase().includes(query)
    );
  }

  get running(): TournamentDashboardItem[] {
    return (this.data?.running ?? []).filter((item) =>
      this.participatedTournamentIds.has(item.tournamentId) && this.matchesSearch(item),
    );
  }
  get upcoming(): TournamentDashboardItem[] {
    return (this.data?.upcoming ?? []).filter((item) =>
      this.participatedTournamentIds.has(item.tournamentId) && this.matchesSearch(item),
    );
  }
  get finished(): TournamentDashboardItem[] {
    return (this.data?.finished ?? []).filter((item) =>
      this.participatedTournamentIds.has(item.tournamentId) && this.matchesSearch(item),
    );
  }
  get cancelled(): TournamentDashboardItem[] {
    return (this.data?.cancelled ?? []).filter((item) =>
      this.participatedTournamentIds.has(item.tournamentId) && this.matchesSearch(item),
    );
  }
  get totalCount(): number {
    return this.running.length + this.upcoming.length + this.finished.length + this.cancelled.length;
  }

  formatLabel(value: string): string {
    return value
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  topTeam(
    tournament: TournamentDashboardItem,
  ): TournamentTeamStatistics | null {
    return tournament.teams?.[0] ?? null;
  }
}
