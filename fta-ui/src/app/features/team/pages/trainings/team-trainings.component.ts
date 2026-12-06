import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { forkJoin } from "rxjs";
import { RevealDirective } from "../../shared/reveal.directive";
import { TeamTrainingService } from "../../core/team-training.service";
import {
  TeamOption,
  TeamTrainingSession,
  TeamTrainingStatistics,
} from "../../core/team-training.models";

@Component({
  selector: "app-team-trainings",
  standalone: true,
  imports: [CommonModule, FormsModule, RevealDirective],
  templateUrl: "./team-trainings.component.html",
  styleUrl: "./team-trainings.component.css",
})
export class TeamTrainingsComponent implements OnInit {
  private readonly trainingService = inject(TeamTrainingService);
  private readonly route = inject(ActivatedRoute);
  teams: TeamOption[] = [];
  selectedTeamId = "";
  sessions: TeamTrainingSession[] = [];
  statistics: TeamTrainingStatistics | null = null;
  loading = true;
  loadingPage = false;
  error = "";
  search = "";
  page = 0;
  readonly pageSize = 3;
  totalElements = 0;
  totalPages = 0;

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => this.loadTeams(params.get("id")));
  }

  private loadTeams(routeTeamId: string | null): void {
    this.loading = true;
    this.trainingService.getTeams().subscribe({
      next: (response) => {
        this.teams = response.content ?? [];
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
        this.error = "Unable to load teams.";
      },
    });
  }

  selectTeam(teamId: string): void {
    if (!teamId) return;
    this.selectedTeamId = teamId;
    this.page = 0;
    this.loadData();
  }

  loadData(): void {
    if (!this.selectedTeamId) return;
    this.loadingPage = true;
    this.error = "";
    forkJoin({
      page: this.trainingService.getSessions(
        this.selectedTeamId,
        this.page,
        this.pageSize,
        this.search.trim(),
      ),
      statistics: this.trainingService.getStatistics(this.selectedTeamId),
    }).subscribe({
      next: ({ page, statistics }) => {
        this.sessions = page.content ?? [];
        this.totalElements = page.totalElements ?? 0;
        this.totalPages = page.totalPages ?? 0;
        this.statistics = statistics;
        this.loadingPage = false;
      },
      error: () => {
        this.loadingPage = false;
        this.error =
          "Training data is unavailable. Check the Team and Training services.";
      },
    });
  }

  searchSessions(): void {
    this.page = 0;
    this.loadSessionsPage();
  }
  previousPage(): void {
    if (this.page > 0) {
      this.page--;
      this.loadSessionsPage();
    }
  }
  nextPage(): void {
    if (this.page + 1 < this.totalPages) {
      this.page++;
      this.loadSessionsPage();
    }
  }
  goToPage(index: number): void {
    if (index >= 0 && index < this.totalPages) {
      this.page = index;
      this.loadSessionsPage();
    }
  }

  private loadSessionsPage(): void {
    if (!this.selectedTeamId) return;
    this.loadingPage = true;
    this.error = "";
    this.trainingService
      .getSessions(
        this.selectedTeamId,
        this.page,
        this.pageSize,
        this.search.trim(),
      )
      .subscribe({
        next: (response) => {
          this.sessions = response.content ?? [];
          this.totalElements = response.totalElements ?? 0;
          this.totalPages = response.totalPages ?? 0;
          this.loadingPage = false;
        },
        error: () => {
          this.loadingPage = false;
          this.error = "Unable to load training sessions.";
        },
      });
  }

  get pageLabel(): string {
    return this.totalPages ? `${this.page + 1} / ${this.totalPages}` : "0 / 0";
  }
  get pageStart(): number {
    return this.totalElements ? this.page * this.pageSize + 1 : 0;
  }
  get pageEnd(): number {
    return Math.min((this.page + 1) * this.pageSize, this.totalElements);
  }
  get pageDots(): number[] {
    return Array.from({ length: this.totalPages }, (_, index) => index);
  }
  get nextSessionDate(): string {
    return this.statistics?.nextSessionDate ?? "";
  }
  status(session: TeamTrainingSession): "UPCOMING" | "COMPLETED" {
    return session.date >= this.todayIso() ? "UPCOMING" : "COMPLETED";
  }
  todayIso(): string {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 10);
  }
  label(value: string): string {
    return (value ?? "")
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }
  initials(value: string): string {
    return value
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }
  fieldUsageEntries(): Array<{ name: string; count: number }> {
    return Object.entries(this.statistics?.fieldUsage ?? {})
      .map(([, count], index) => ({ name: `Field ${index + 1}`, count }))
      .sort((a, b) => b.count - a.count);
  }
  distributionEntries(): Array<{ name: string; count: number }> {
    return Object.entries(this.statistics?.exerciseTypeDistribution ?? {})
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }
}
