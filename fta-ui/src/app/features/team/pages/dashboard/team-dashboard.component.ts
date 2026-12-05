import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { RouterLink } from "@angular/router";
import { forkJoin } from "rxjs";
import { RevealDirective } from "../../shared/reveal.directive";
import { TeamScheduleService } from "../../core/team-schedule.service";
import {
  MatchScheduleItem,
  TeamOption,
  TeamScheduleResponse,
  TeamStatistics,
} from "../../core/team-schedule.models";

@Component({
  selector: "app-team-dashboard",
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RevealDirective],
  templateUrl: "./team-dashboard.component.html",
  styleUrl: "./team-dashboard.component.css",
})
export class TeamDashboardComponent implements OnInit {
  private readonly teamService = inject(TeamScheduleService);

  teams: TeamOption[] = [];
  selectedTeamId = "";
  statistics: TeamStatistics | null = null;
  schedule: TeamScheduleResponse | null = null;
  loading = true;
  error = "";

  ngOnInit(): void {
    this.teamService.getTeams().subscribe({
      next: (response) => {
        this.teams = response.content ?? [];
        const firstTeam = this.teams[0];
        if (firstTeam) this.selectTeam(firstTeam.id);
        else {
          this.loading = false;
          this.error = "No teams are registered yet.";
        }
      },
      error: () => {
        this.loading = false;
        this.error = "Unable to load teams from the Team service.";
      },
    });
  }

  selectTeam(teamId: string): void {
    if (!teamId) return;
    this.selectedTeamId = teamId;
    this.loading = true;
    this.error = "";
    const now = new Date();
    const from = this.dateKey(new Date(now.getFullYear(), now.getMonth(), 1));
    const to = this.dateKey(new Date(now.getFullYear(), now.getMonth() + 1, 0));

    forkJoin({
      statistics: this.teamService.getStatistics(teamId),
      schedule: this.teamService.getSchedule(teamId, from, to),
    }).subscribe({
      next: ({ statistics, schedule }) => {
        this.statistics = statistics;
        this.schedule = schedule;
        this.loading = false;
      },
      error: () => {
        this.statistics = null;
        this.schedule = null;
        this.loading = false;
        this.error = "Unable to load this team's statistics and schedule.";
      },
    });
  }

  get selectedTeam(): TeamOption | undefined {
    return this.teams.find((team) => team.id === this.selectedTeamId);
  }

  get upcomingMatches(): MatchScheduleItem[] {
    const today = this.dateKey(new Date());
    return (this.schedule?.matches ?? [])
      .filter((match) => match.date?.slice(0, 10) >= today && match.status !== "CANCELLED")
      .sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? "").localeCompare(b.time ?? ""))
      .slice(0, 4);
  }

  opponent(match: MatchScheduleItem): string {
    if (!this.selectedTeamId) return "Opponent";
    return match.homeTeamId === this.selectedTeamId ? match.awayTeamId : match.homeTeamId;
  }

  venue(match: MatchScheduleItem): string {
    return match.homeTeamId === this.selectedTeamId ? "Home" : "Away";
  }

  label(value: string): string {
    return (value ?? "").replace(/_/g, " ").toLowerCase()
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  dateKey(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }
}
