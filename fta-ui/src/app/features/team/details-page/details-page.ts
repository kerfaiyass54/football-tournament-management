import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { RevealDirective } from "../shared/reveal.directive";
import {
  MatchResultSummary,
  PlayerPerformanceSummary,
  TeamDetailsResponse,
  TeamPerformanceStatistics,
  TeamSummary,
} from "../core/team-details.models";
import { TeamDetailsService } from "../core/team-details.service";

@Component({
  selector: "app-details-page",
  standalone: true,
  imports: [CommonModule, FormsModule, RevealDirective],
  templateUrl: "./details-page.html",
  styleUrl: "./details-page.css",
})
export class DetailsPage implements OnInit {
  private readonly detailsService = inject(TeamDetailsService);
  private readonly route = inject(ActivatedRoute);

  teams: TeamSummary[] = [];
  selectedTeamId = "";
  details: TeamDetailsResponse | null = null;
  loadingTeams = true;
  loadingDetails = false;
  error = "";

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => this.loadTeams(params.get("id")));
  }

  private loadTeams(routeTeamId: string | null): void {
    this.loadingTeams = true;
    this.error = "";
    this.detailsService.getTeams().subscribe({
      next: (page) => {
        this.teams = page.content ?? [];
        this.loadingTeams = false;
        const requested =
          routeTeamId && this.teams.some((team) => team.id === routeTeamId)
            ? routeTeamId
            : (this.teams[0]?.id ?? "");
        if (requested) this.selectTeam(requested);
        else this.error = "No teams are available yet.";
      },
      error: () => {
        this.loadingTeams = false;
        this.error =
          "Unable to load teams. Check that the Team service is running.";
      },
    });
  }

  selectTeam(teamId: string): void {
    if (!teamId) return;
    this.selectedTeamId = teamId;
    this.loadingDetails = true;
    this.error = "";
    this.details = null;
    this.detailsService.getDetails(teamId).subscribe({
      next: (details) => {
        this.details = details;
        this.loadingDetails = false;
      },
      error: () => {
        this.loadingDetails = false;
        this.error = "Unable to load this team's details.";
      },
    });
  }

  get performance(): TeamPerformanceStatistics | null {
    return this.details?.performanceStatistics ?? null;
  }

  get winRate(): number {
    const stats = this.performance;
    if (stats?.matchesPlayed)
      return Math.round((stats.wins / stats.matchesPlayed) * 100);
    const results = this.details?.matchResults ?? [];
    const wins = results.filter(
      (result) => this.resultLabel(result) === "Win",
    ).length;
    return results.length ? Math.round((wins / results.length) * 100) : 0;
  }

  get goalsFor(): number {
    if (this.performance?.matchesPlayed) return this.performance.goalsFor;
    return (this.details?.matchResults ?? []).reduce(
      (total, result) =>
        total +
        (result.homeTeamId === this.details?.team.id
          ? result.homeGoals
          : result.awayGoals),
      0,
    );
  }

  get goalsAgainst(): number {
    if (this.performance?.matchesPlayed) return this.performance.goalsAgainst;
    return (this.details?.matchResults ?? []).reduce(
      (total, result) =>
        total +
        (result.homeTeamId === this.details?.team.id
          ? result.awayGoals
          : result.homeGoals),
      0,
    );
  }

  get playerRows(): PlayerPerformanceSummary[] {
    return Object.entries(this.details?.playerPerformances ?? {})
      .map(([playerId, performances]) => {
        const totals = performances.reduce(
          (acc, item) => ({
            minutes: acc.minutes + (item.minutesPlayed ?? 0),
            rating: acc.rating + (item.rating ?? 0),
            goals: acc.goals + (item.goals ?? 0),
            assists: acc.assists + (item.assists ?? 0),
            cards: acc.cards + (item.cards?.length ?? 0),
          }),
          { minutes: 0, rating: 0, goals: 0, assists: 0, cards: 0 },
        );
        const appearances = performances.length;
        return {
          playerId,
          appearances,
          minutesPlayed: totals.minutes,
          averageRating: appearances ? totals.rating / appearances : 0,
          goals: totals.goals,
          assists: totals.assists,
          cards: totals.cards,
        };
      })
      .sort((a, b) => b.averageRating - a.averageRating);
  }

  get recentResults(): MatchResultSummary[] {
    return (this.details?.matchResults ?? []).slice(0, 8);
  }

  resultLabel(result: MatchResultSummary): string {
    if (!this.details || !result.winnerTeamId) return "Draw";
    return result.winnerTeamId === this.details.team.id ? "Win" : "Loss";
  }

  resultClass(result: MatchResultSummary): string {
    return this.resultLabel(result).toLowerCase();
  }

  scoreForTeam(result: MatchResultSummary): string {
    if (!this.details) return "—";
    const isHome = result.homeTeamId === this.details.team.id;
    return isHome
      ? `${result.homeGoals} – ${result.awayGoals}`
      : `${result.awayGoals} – ${result.homeGoals}`;
  }

  opponentId(result: MatchResultSummary): string {
    if (!this.details) return "Opponent";
    return result.homeTeamId === this.details.team.id
      ? result.awayTeamId
      : result.homeTeamId;
  }
}
