import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { forkJoin, of } from "rxjs";
import { catchError } from "rxjs/operators";
import { ManagerTeamWorkspace, ManagerWorkspaceApi } from "../../core/manager-workspace.api";

interface CalendarEntry { id: string; kind: "MATCH" | "TRAINING"; date: string; time: string; title: string; subtitle: string; status: string; }

@Component({
  selector: "app-manager-calendar-live",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./manager-calendar-live.component.html",
  styleUrl: "./manager-calendar-live.component.css",
})
export class ManagerCalendarLiveComponent implements OnInit {
  private readonly api = inject(ManagerWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);
  teams: ManagerTeamWorkspace[] = [];
  selectedTeamId = "";
  entries: CalendarEntry[] = [];
  loading = false;
  error = "";
  filter = "ALL";

  ngOnInit(): void {
    const managerId = this.actorIdentity.resolve("manager", this.route.snapshot.queryParamMap.get("managerId"));
    if (!managerId) { this.error = "Open the calendar with a managerId query parameter."; return; }
    this.loading = true;
    this.api.teamsForManager(managerId).subscribe({
      next: (teams) => { this.teams = teams ?? []; this.selectedTeamId = this.teams[0]?.teamId ?? ""; if (this.selectedTeamId) this.load(); else this.loading = false; },
      error: () => { this.loading = false; this.error = "Manager teams could not be loaded."; },
    });
  }

  load(): void {
    if (!this.selectedTeamId) return;
    this.loading = true; this.error = "";
    forkJoin({
      matches: this.api.schedule(this.selectedTeamId).pipe(catchError(() => of([]))),
      trainings: this.api.trainings(this.selectedTeamId).pipe(catchError(() => of([]))),
      fields: this.api.fields().pipe(catchError(() => of([]))),
    }).subscribe({
      next: ({ matches, trainings, fields }) => {
        const fieldMap = new Map((fields as any[]).map((field) => [field.id, `Training field in ${field.city}`]));
        const teamName = this.teams.find((team) => team.teamId === this.selectedTeamId)?.teamName ?? "Team";
        const matchEntries: CalendarEntry[] = (matches as any[]).map((match) => ({
          id: match.id, kind: "MATCH", date: match.date, time: match.time,
          title: `${match.homeTeamName} vs ${match.awayTeamName}`,
          subtitle: `${match.tournamentName} · ${match.stadiumName}`, status: match.status,
        }));
        const trainingEntries: CalendarEntry[] = (trainings as any[]).map((training) => ({
          id: training.id, kind: "TRAINING", date: training.date, time: "",
          title: training.exerciseType, subtitle: `${teamName} · ${fieldMap.get(training.fieldId) ?? "Training field"} · ${training.duration} min`,
          status: "Scheduled",
        }));
        this.entries = [...matchEntries, ...trainingEntries].sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time));
        this.loading = false;
      },
      error: () => { this.loading = false; this.error = "Calendar data could not be loaded."; },
    });
  }

  get filtered(): CalendarEntry[] { return this.entries.filter((entry) => this.filter === "ALL" || entry.kind === this.filter); }
}
