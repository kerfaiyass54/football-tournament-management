import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { forkJoin } from "rxjs";
import { RevealDirective } from "../../shared/reveal.directive";
import { TeamScheduleService } from "../../core/team-schedule.service";
import { TeamDetailsService } from "../../core/team-details.service";
import { MatchScheduleItem, TeamScheduleResponse } from "../../core/team-schedule.models";
import {
  MatchResultSummary, PlayerMatchPerformance, PlayerPerformanceDetails,
  PlayerPerformanceSummary, TeamDetailsResponse, TeamPerformanceStatistics,
  TeamSelectionOption, TeamSummary,
} from "../../core/team-details.models";

@Component({
  selector: "app-team-dashboard",
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RevealDirective],
  templateUrl: "./team-dashboard.component.html",
  styleUrl: "./team-dashboard.component.css",
})
export class TeamDashboardComponent implements OnInit {
  private readonly detailsService = inject(TeamDetailsService);
  private readonly scheduleService = inject(TeamScheduleService);
  teams: TeamSelectionOption[] = [];
  selectedTeamId = "";
  details: TeamDetailsResponse | null = null;
  schedule: TeamScheduleResponse | null = null;
  loadingTeams = true;
  loadingDetails = false;
  error = "";

  ngOnInit(): void {
    this.detailsService.getTeams().subscribe({
      next: (page) => {
        this.teams = page.content ?? [];
        this.loadingTeams = false;
        if (this.teams[0]) this.selectTeam(this.teams[0].id);
        else this.error = "No teams are available yet.";
      },
      error: () => { this.loadingTeams = false; this.error = "Unable to load teams. Check that the Team service is running."; },
    });
  }

  selectTeam(teamId: string): void {
    if (!teamId) return;
    this.selectedTeamId = teamId;
    this.loadingDetails = true;
    this.error = "";
    this.details = null;
    this.schedule = null;
    const now = new Date();
    const from = this.dateKey(new Date(now.getFullYear(), now.getMonth(), 1));
    const to = this.dateKey(new Date(now.getFullYear(), now.getMonth() + 1, 0));
    forkJoin({
      details: this.detailsService.getDetails(teamId),
      schedule: this.scheduleService.getSchedule(teamId, from, to),
    }).subscribe({
      next: ({ details, schedule }) => { this.details = details; this.schedule = schedule; this.loadingDetails = false; },
      error: () => { this.loadingDetails = false; this.error = "Unable to load this team's overview. Please check the Team, Match and statistics services."; },
    });
  }

  get team(): TeamSummary | null { return this.details?.team ?? null; }
  get performance(): TeamPerformanceStatistics | null { return this.details?.performanceStatistics ?? null; }
  get winRate(): number {
    const stats = this.performance;
    if (stats?.matchesPlayed) return Math.round(((stats.wins ?? 0) / stats.matchesPlayed) * 100);
    const results = this.details?.matchResults ?? [];
    const wins = results.filter((result) => this.resultLabel(result) === "Win").length;
    return results.length ? Math.round((wins / results.length) * 100) : 0;
  }
  get goalsFor(): number {
    if (this.performance) return this.performance.goalsFor ?? 0;
    return (this.details?.matchResults ?? []).reduce((total, result) =>
      total + (result.homeTeamName === this.team?.name ? result.homeGoals : result.awayGoals), 0);
  }
  get goalsAgainst(): number {
    if (this.performance) return this.performance.goalsAgainst ?? 0;
    return (this.details?.matchResults ?? []).reduce((total, result) =>
      total + (result.homeTeamName === this.team?.name ? result.awayGoals : result.homeGoals), 0);
  }
  get recentResults(): MatchResultSummary[] { return [...(this.details?.matchResults ?? [])].slice(0, 8); }

  get playerRows(): PlayerPerformanceSummary[] {
    return (this.details?.playerPerformances ?? []).map((player: PlayerPerformanceDetails) => {
      const performances = player.performances ?? [];
      const totals = performances.reduce((acc, item: PlayerMatchPerformance) => ({
        minutes: acc.minutes + (item.minutesPlayed ?? 0),
        rating: acc.rating + (item.rating ?? 0),
        goals: acc.goals + (item.goals ?? 0),
        assists: acc.assists + (item.assists ?? 0),
        cards: acc.cards + (item.cards?.length ?? 0),
      }), { minutes: 0, rating: 0, goals: 0, assists: 0, cards: 0 });
      const appearances = performances.length;
      return {
        playerName: player.playerName,
        appearances,
        minutesPlayed: totals.minutes,
        averageRating: appearances ? totals.rating / appearances : 0,
        goals: totals.goals, assists: totals.assists, cards: totals.cards,
      };
    }).sort((a, b) => b.averageRating - a.averageRating);
  }

  get upcomingMatches(): MatchScheduleItem[] {
    const today = this.dateKey(new Date());
    return [...(this.schedule?.matches ?? [])]
      .filter((match) => match.date.slice(0, 10) >= today && match.status !== "CANCELLED")
      .sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? "").localeCompare(b.time ?? ""))
      .slice(0, 5);
  }
  resultLabel(result: MatchResultSummary): string {
    if (!this.team || !result.winnerTeamName) return "Draw";
    return result.winnerTeamName === this.team.name ? "Win" : "Loss";
  }
  resultClass(result: MatchResultSummary): string { return this.resultLabel(result).toLowerCase(); }
  scoreForTeam(result: MatchResultSummary): string {
    if (!this.team) return "—";
    return result.homeTeamName === this.team.name
      ? `${result.homeGoals} – ${result.awayGoals}`
      : `${result.awayGoals} – ${result.homeGoals}`;
  }
  opponentName(result: MatchResultSummary): string {
    if (!this.team) return "Opponent details unavailable";
    return result.homeTeamName === this.team.name
      ? result.awayTeamName || "Opponent details unavailable"
      : result.homeTeamName || "Opponent details unavailable";
  }
  opponent(match: MatchScheduleItem): string {
    if (match.homeTeamId === this.selectedTeamId) return match.awayTeamName || "Opponent details unavailable";
    return match.homeTeamName || "Opponent details unavailable";
  }
  venue(match: MatchScheduleItem): string {
    return match.homeTeamId === this.selectedTeamId ? "Home" : "Away";
  }
  label(value: string | null | undefined): string {
    return (value ?? "").replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
  }
  dateKey(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }
}
