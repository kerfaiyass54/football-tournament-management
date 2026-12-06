import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { forkJoin, of } from "rxjs";
import { catchError } from "rxjs/operators";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { OrganizerWorkspaceApi } from "../../core/organizer-workspace.api";

type MatchStatus = "SCHEDULED" | "IN_PROGRESS" | "COMPLETED" | "POSTPONED" | "TO_BE_REPEATED" | "CANCELLED";
interface OrganizerFixture {
  id: string;
  tournamentName: string;
  date: string;
  time: string;
  homeTeamName: string;
  awayTeamName: string;
  stadiumName: string;
  refereeName: string;
  round: string;
  status: MatchStatus;
}

@Component({
  selector: "app-organizer-matches-ticketing",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./organizer-matches-ticketing.component.html",
  styleUrl: "./organizer-matches-ticketing.component.css",
})
export class OrganizerMatchesTicketingComponent implements OnInit {
  private readonly api = inject(OrganizerWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);

  fixtures: OrganizerFixture[] = [];
  loading = false;
  savingId = "";
  error = "";
  success = "";
  search = "";
  statusFilter = "ALL";

  ngOnInit(): void {
    const organizerId = this.actorIdentity.resolve("organizer", this.route.snapshot.queryParamMap.get("organizerId"));
    if (!organizerId) {
      this.error = "No organizer identity is configured. Set organizerId in the actor configuration or pass it in the URL.";
      return;
    }
    this.load(organizerId);
  }

  load(organizerId: string): void {
    this.loading = true;
    this.error = "";
    this.api.tournaments().subscribe({
      next: (rows) => {
        const tournaments = (rows as any[] ?? []).filter((row) => String(row.organizerId) === organizerId);
        if (!tournaments.length) {
          this.fixtures = [];
          this.loading = false;
          return;
        }
        forkJoin(tournaments.map((tournament) => this.api.fixtures(String(tournament.id)).pipe(catchError(() => of([]))))).subscribe({
          next: (fixtureGroups) => {
            this.fixtures = fixtureGroups.flatMap((group, index) => (group as any[]).map((match) => ({
              id: String(match.id),
              tournamentName: String(tournaments[index].name ?? "Tournament"),
              date: String(match.date ?? ""),
              time: String(match.time ?? ""),
              homeTeamName: String(match.homeTeamName ?? "Home team pending"),
              awayTeamName: String(match.awayTeamName ?? "Away team pending"),
              stadiumName: String(match.stadiumName ?? "Venue to be confirmed"),
              refereeName: String(match.refereeName ?? "Unassigned"),
              round: String(match.round ?? "Fixture"),
              status: match.status as MatchStatus,
            }))).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
            this.loading = false;
          },
          error: () => {
            this.loading = false;
            this.error = "Tournament fixtures could not be aggregated.";
          },
        });
      },
      error: () => {
        this.loading = false;
        this.error = "Organizer tournaments could not be loaded.";
      },
    });
  }

  get filtered(): OrganizerFixture[] {
    return this.fixtures.filter((fixture) => {
      const text = [fixture.homeTeamName, fixture.awayTeamName, fixture.tournamentName, fixture.stadiumName, fixture.round]
        .join(" ").toLowerCase();
      return text.includes(this.search.toLowerCase()) &&
        (this.statusFilter === "ALL" || fixture.status === this.statusFilter);
    });
  }

  count(status: MatchStatus): number {
    return this.fixtures.filter((fixture) => fixture.status === status).length;
  }

  label(status: MatchStatus): string {
    return ({
      SCHEDULED: "Scheduled",
      IN_PROGRESS: "In progress",
      COMPLETED: "Completed",
      POSTPONED: "Postponed",
      TO_BE_REPEATED: "To be replayed",
      CANCELLED: "Cancelled",
    } as Record<MatchStatus, string>)[status] ?? status;
  }

  nextAction(status: MatchStatus): { label: string; value: "IN_PROGRESS" | "COMPLETED" | null } {
    if (status === "SCHEDULED") return { label: "Kick off", value: "IN_PROGRESS" };
    if (status === "IN_PROGRESS") return { label: "Complete match", value: "COMPLETED" };
    return { label: "—", value: null };
  }

  advance(fixture: OrganizerFixture): void {
    const action = this.nextAction(fixture.status);
    if (!action.value || this.savingId) return;
    this.savingId = fixture.id;
    this.error = "";
    this.success = "";
    this.api.updateMatchStatus(fixture.id, action.value).subscribe({
      next: () => {
        fixture.status = action.value!;
        this.success = `${fixture.homeTeamName} vs ${fixture.awayTeamName}: status updated to ${this.label(fixture.status)}.`;
        this.savingId = "";
      },
      error: (error) => {
        this.savingId = "";
        this.error = error?.error?.message ?? "The Match service rejected this status transition.";
      },
    });
  }
}
