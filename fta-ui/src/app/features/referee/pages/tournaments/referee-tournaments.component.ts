import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { RefereeWorkspaceApi } from "../../core/referee-workspace.api";

@Component({
  selector: "app-referee-tournaments",
  standalone: true,
  templateUrl: "./referee-tournaments.component.html",
  styleUrl: "./referee-tournaments.component.css",
})
export class RefereeTournamentsComponent implements OnInit {
  private readonly api = inject(RefereeWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);
  tournaments: { name: string; format: string; season: string; matches: number; status: string }[] = [];
  loading = false;
  error = "";
  ngOnInit(): void {
    const refereeId = this.actorIdentity.resolve("referee", this.route.snapshot.queryParamMap.get("refereeId"));
    if (!refereeId) { this.error = "Open tournaments from your referee workspace to review assigned competitions."; return; }
    this.loading = true;
    this.api.tournaments(refereeId).subscribe({
      next: (rows: any[]) => {
        const today = new Date().toISOString().slice(0,10);
        this.tournaments = (rows ?? []).map((row) => ({
          name: row.name, format: "Competition",
          season: row.firstMatch && row.lastMatch ? `${String(row.firstMatch).slice(0,4)} / ${String(row.lastMatch).slice(0,4)}` : "—",
          matches: row.assignedMatches,
          status: row.lastMatch && row.lastMatch < today ? "Completed" : "Active",
        }));
        this.loading = false;
      },
      error: () => { this.loading = false; this.error = "Assigned tournaments could not be loaded."; },
    });
  }
}
