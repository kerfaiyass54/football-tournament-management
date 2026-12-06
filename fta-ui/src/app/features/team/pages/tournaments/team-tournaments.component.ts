import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { RevealDirective } from "../../shared/reveal.directive";
import { TeamTournamentService } from "../../core/team-tournament.service";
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
  data: TournamentDashboardResponse | null = null;
  loading = true;
  error = "";
  search = "";

  ngOnInit(): void {
    this.loadDashboard();
  }

  loadDashboard(): void {
    this.loading = true;
    this.error = "";
    this.tournamentService.getDashboard().subscribe({
      next: (data) => {
        this.data = data;
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error =
          "Unable to load tournament data. Check Tournament service and statistics agent.";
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
      this.matchesSearch(item),
    );
  }
  get upcoming(): TournamentDashboardItem[] {
    return (this.data?.upcoming ?? []).filter((item) =>
      this.matchesSearch(item),
    );
  }
  get finished(): TournamentDashboardItem[] {
    return (this.data?.finished ?? []).filter((item) =>
      this.matchesSearch(item),
    );
  }
  get cancelled(): TournamentDashboardItem[] {
    return (this.data?.cancelled ?? []).filter((item) =>
      this.matchesSearch(item),
    );
  }
  get totalCount(): number {
    return (
      (this.data?.running.length ?? 0) +
      (this.data?.upcoming.length ?? 0) +
      (this.data?.finished.length ?? 0) +
      (this.data?.cancelled.length ?? 0)
    );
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
