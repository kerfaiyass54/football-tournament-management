import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { RevealDirective } from "../../shared/reveal.directive";
import { TeamScheduleService } from "../../core/team-schedule.service";
import {
  CalendarDay,
  FinishedMatchEvent,
  MatchScheduleItem,
  TeamOption,
  TeamScheduleResponse,
  TrainingScheduleItem,
} from "../../core/team-schedule.models";

@Component({
  selector: "app-team-schedule",
  standalone: true,
  imports: [CommonModule, FormsModule, RevealDirective],
  templateUrl: "./team-schedule.component.html",
  styleUrl: "./team-schedule.component.css",
})
export class TeamScheduleComponent implements OnInit {
  private readonly scheduleService = inject(TeamScheduleService);
  private readonly route = inject(ActivatedRoute);
  teams: TeamOption[] = [];
  selectedTeamId = "";
  data: TeamScheduleResponse | null = null;
  currentMonth = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  selectedDate = new Date();
  loading = true;
  loadingSchedule = false;
  error = "";

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => this.loadTeams(params.get("id")));
  }

  private loadTeams(routeTeamId: string | null): void {
    this.loading = true;
    this.scheduleService.getTeams().subscribe({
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
        this.error = "Unable to load teams.";
      },
    });
  }

  selectTeam(teamId: string): void {
    if (!teamId) return;
    this.selectedTeamId = teamId;
    this.loadSchedule();
  }

  loadSchedule(): void {
    if (!this.selectedTeamId) return;
    this.loadingSchedule = true;
    this.error = "";
    const from = this.dateKey(
      new Date(
        this.currentMonth.getFullYear(),
        this.currentMonth.getMonth(),
        1,
      ),
    );
    const to = this.dateKey(
      new Date(
        this.currentMonth.getFullYear(),
        this.currentMonth.getMonth() + 1,
        0,
      ),
    );
    this.scheduleService.getSchedule(this.selectedTeamId, from, to).subscribe({
      next: (data) => {
        this.data = data;
        this.loadingSchedule = false;
      },
      error: () => {
        this.loadingSchedule = false;
        this.error = "Unable to load the team schedule.";
      },
    });
  }

  get monthLabel(): string {
    return this.currentMonth.toLocaleDateString(undefined, {
      month: "long",
      year: "numeric",
    });
  }

  get calendarDays(): CalendarDay[] {
    const year = this.currentMonth.getFullYear();
    const month = this.currentMonth.getMonth();
    const first = new Date(year, month, 1);
    const offset = (first.getDay() + 6) % 7;
    const start = new Date(year, month, 1 - offset);
    return Array.from({ length: 42 }, (_, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      const key = this.dateKey(date);
      const matches = this.matchesForDate(key);
      const trainings = this.trainingsForDate(key);
      const matchIds = new Set(
        matches
          .filter((match) => match.status === "COMPLETED")
          .map((match) => match.id),
      );
      const finishedCount = (this.data?.finishedEvents ?? []).filter((event) =>
        matchIds.has(event.matchId),
      ).length;
      return {
        date,
        key,
        inCurrentMonth: date.getMonth() === month,
        matchCount: matches.length,
        trainingCount: trainings.length,
        finishedCount,
      };
    });
  }

  get selectedMatches(): MatchScheduleItem[] {
    return this.matchesForDate(this.dateKey(this.selectedDate));
  }
  get selectedTrainings(): TrainingScheduleItem[] {
    return this.trainingsForDate(this.dateKey(this.selectedDate));
  }
  get selectedFinishedEvents(): FinishedMatchEvent[] {
    const matchIds = new Set(
      this.selectedMatches
        .filter((match) => match.status === "COMPLETED")
        .map((match) => match.id),
    );
    return (this.data?.finishedEvents ?? [])
      .filter((event) => matchIds.has(event.matchId))
      .sort((a, b) => a.sequence - b.sequence);
  }
  get selectedEventCount(): number {
    return this.selectedMatches.length + this.selectedTrainings.length;
  }

  changeMonth(offset: number): void {
    this.currentMonth = new Date(
      this.currentMonth.getFullYear(),
      this.currentMonth.getMonth() + offset,
      1,
    );
    this.selectedDate = new Date(this.currentMonth);
    this.loadSchedule();
  }
  selectDay(day: CalendarDay): void {
    this.selectedDate = new Date(day.date);
  }
  isSelected(day: CalendarDay): boolean {
    return day.key === this.dateKey(this.selectedDate);
  }
  dateKey(date: Date): string {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  }
  matchesForDate(key: string): MatchScheduleItem[] {
    return (this.data?.matches ?? []).filter(
      (match) => match.date?.slice(0, 10) === key,
    );
  }
  trainingsForDate(key: string): TrainingScheduleItem[] {
    return (this.data?.trainings ?? []).filter(
      (training) => training.date?.slice(0, 10) === key,
    );
  }
  opponent(match: MatchScheduleItem): string {
    return match.homeTeamId === this.selectedTeamId
      ? (match.awayTeamName || "Opponent details unavailable")
      : (match.homeTeamName || "Opponent details unavailable");
  }
  matchTitle(match: MatchScheduleItem): string {
    return match.homeTeamId === this.selectedTeamId
      ? `Home vs ${this.opponent(match)}`
      : `Away at ${this.opponent(match)}`;
  }
  timeLabel(time: string): string {
    return time?.slice(0, 5) || "Time TBC";
  }
  label(value: string): string {
    return (value ?? "")
      .replace(/_/g, " ")
      .toLowerCase()
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }
  eventTime(event: FinishedMatchEvent): string {
    return event.addedTime
      ? `${event.minute}'+${event.addedTime}`
      : `${event.minute}'`;
  }
}
