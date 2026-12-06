import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { forkJoin, of } from "rxjs";
import { catchError } from "rxjs/operators";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { ManagerWorkspaceApi } from "../../core/manager-workspace.api";
import { ManagerFixture } from "../../shared/manager.models";

@Component({
  selector: "app-manager-calendar",
  standalone: true,
  imports: [FormsModule],
  templateUrl: "./manager-calendar.component.html",
  styleUrl: "./manager-calendar.component.css",
})
export class ManagerCalendarComponent implements OnInit {
  private readonly api = inject(ManagerWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly identity = inject(ActorIdentityService);
  fixtures: ManagerFixture[] = [];
  loading = false;
  error = "";
  weekDays = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
  today = new Date().toISOString().slice(0, 10);
  selectedMonth = this.today.slice(0, 7);
  selectedDate = "";
  search = "";
  statusFilter = "All statuses";
  teamName = "Assigned team";

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const managerId = this.identity.resolve("manager", params.get("managerId"));
      this.load(managerId);
    });
  }

  private load(managerId: string): void {
    this.loading = true;
    this.error = "";
    this.api.teamsForManager(managerId).subscribe({
      next: (teams) => {
        if (!teams?.length) {
          this.fixtures = [];
          this.loading = false;
          this.error = "No team is currently assigned to this manager.";
          return;
        }
        this.teamName = teams[0].teamName || "Assigned team";
        forkJoin(teams.map((team) => this.api.schedule(team.teamId).pipe(catchError(() => of([]))))).subscribe({
          next: (lists) => {
            this.fixtures = (lists.flat() as any[]).map((match) => this.toFixture(match, teams)).sort((a, b) => a.date.localeCompare(b.date));
            this.loading = false;
          },
          error: () => { this.loading = false; this.error = "Team fixtures could not be loaded from the Match service."; },
        });
      },
      error: () => { this.loading = false; this.error = "Manager team assignments could not be loaded."; },
    });
  }

  private toFixture(match: any, teams: Array<{ teamId: string; teamName: string }>): ManagerFixture {
    const home = teams.some((team) => String(team.teamId) === String(match.homeTeamId));
    const ownTeamId = home ? match.homeTeamId : match.awayTeamId;
    const opponent = home ? match.awayTeamName : match.homeTeamName;
    const status = String(match.status ?? "").toUpperCase();
    const label: ManagerFixture["status"] =
      status.includes("COMPLETED") ? "Completed" :
      status.includes("POSTPON") || status.includes("REPEAT") ? "Postponed" :
      status.includes("CANCEL") ? "Postponed" : "Upcoming";
    return {
      id: String(match.id),
      opponent: opponent || "Opponent not available",
      competition: match.tournamentName || "Competition not available",
      date: String(match.date ?? ""),
      time: String(match.time ?? ""),
      venue: match.stadiumName || "Venue not available",
      home: String(match.homeTeamId) === String(ownTeamId),
      status: label,
    };
  }

  get monthLabel(): string {
    return new Date(this.selectedMonth + "-01T12:00:00").toLocaleDateString("en-GB", { month: "long", year: "numeric" });
  }
  get days() {
    const [y, m] = this.selectedMonth.split("-").map(Number);
    const first = new Date(y, m - 1, 1);
    const offset = (first.getDay() + 6) % 7;
    const count = new Date(y, m, 0).getDate();
    const total = Math.ceil((offset + count) / 7) * 7;
    return Array.from({ length: total }, (_, i) => {
      const d = new Date(y, m - 1, 1 - offset + i);
      return { key: d.toISOString().slice(0, 10), day: d.getDate(), currentMonth: d.getMonth() === m - 1 };
    });
  }
  get selectedEvents() {
    return this.fixtures.filter((f) => this.selectedDate ? f.date === this.selectedDate : f.status === "Upcoming").sort((a, b) => a.date.localeCompare(b.date));
  }
  get filtered() {
    return this.fixtures.filter((f) =>
      (f.opponent + " " + f.competition + " " + f.venue).toLowerCase().includes(this.search.toLowerCase()) &&
      (this.statusFilter === "All statuses" || f.status === this.statusFilter),
    ).sort((a, b) => a.date.localeCompare(b.date));
  }
  get nextMatch(): ManagerFixture | undefined {
    return this.fixtures.filter((f) => f.status === "Upcoming" && f.date >= this.today).sort((a, b) => a.date.localeCompare(b.date))[0];
  }
  get monthCount() { return this.fixtures.filter((f) => f.date.startsWith(this.selectedMonth)).length; }
  count(status: string) { return this.fixtures.filter((f) => f.status === status).length; }
  hasEvent(day: string) { return this.fixtures.some((f) => f.date === day); }
  shiftMonth(delta: number) {
    const date = new Date(this.selectedMonth + "-01T12:00:00");
    date.setMonth(date.getMonth() + delta);
    this.selectedMonth = date.toISOString().slice(0, 7);
    this.selectedDate = "";
  }
}
