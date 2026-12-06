import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { forkJoin, of } from "rxjs";
import { catchError } from "rxjs/operators";
import { OrganizerWorkspaceApi } from "../../core/organizer-workspace.api";

interface FixtureRow { id: string; tournamentName: string; date: string; time: string; homeTeamName: string; awayTeamName: string; stadiumName: string; refereeName: string; status: string; }

@Component({
  selector: "app-organizer-schedule-live",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./organizer-schedule-live.component.html",
  styleUrl: "./organizer-schedule-live.component.css",
})
export class OrganizerScheduleLiveComponent implements OnInit {
  private readonly api = inject(OrganizerWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);
  private readonly actorIdentity = inject(ActorIdentityService);
  fixtures: FixtureRow[] = [];
  loading = false;
  error = "";
  filter = "ALL";
  ngOnInit(): void {
    const organizerId = this.actorIdentity.resolve("organizer", this.actorIdentity.resolve("organizer", this.route.snapshot.queryParamMap.get("organizerId")));
    if (!organizerId) { this.error = "Open the organizer calendar with an organizerId query parameter."; return; }
    this.loading = true;
    this.api.tournaments().subscribe({
      next: (rows) => {
        const tournaments = (rows as any[] ?? []).filter((row) => String(row.organizerId) === organizerId);
        if (!tournaments.length) { this.loading = false; this.fixtures = []; return; }
        forkJoin(tournaments.map((tournament) => this.api.fixtures(String(tournament.id)).pipe(
          catchError(() => of([])),
        ))).subscribe({
          next: (groups) => {
            this.fixtures = groups.flatMap((items, index) => (items as any[]).map((match) => ({
              ...match, tournamentName: tournaments[index].name,
            }))).sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time));
            this.loading = false;
          },
          error: () => { this.loading = false; this.error = "Tournament fixtures could not be aggregated."; },
        });
      },
      error: () => { this.loading = false; this.error = "Organizer tournaments could not be loaded."; },
    });
  }
  get filtered(): FixtureRow[] { return this.fixtures.filter((fixture) => this.filter === "ALL" || fixture.status === this.filter); }
}
