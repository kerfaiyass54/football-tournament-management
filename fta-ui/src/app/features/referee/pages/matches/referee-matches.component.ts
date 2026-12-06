import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { RefereeMatchDetails, RefereeWorkspaceApi } from "../../core/referee-workspace.api";

@Component({
  selector: "app-referee-matches",
  standalone: true,
  templateUrl: "./referee-matches.component.html",
  styleUrl: "./referee-matches.component.css",
})
export class RefereeMatchesComponent implements OnInit {
  private readonly api = inject(RefereeWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);
  private readonly actorIdentity = inject(ActorIdentityService);
  matches: RefereeMatchDetails[] = [];
  loading = false;
  error = "";
  ngOnInit(): void {
    const refereeId = this.actorIdentity.resolve("referee", this.actorIdentity.resolve("referee", this.route.snapshot.queryParamMap.get("refereeId")));
    if (!refereeId) { this.error = "Open match history from your referee workspace to review completed fixtures."; return; }
    this.loading = true;
    this.api.assignedMatches(refereeId).subscribe({
      next: (matches) => { this.matches = (matches ?? []).filter((match) => match.status === "COMPLETED"); this.loading = false; },
      error: () => { this.loading = false; this.error = "Referee match history could not be loaded."; },
    });
  }
}
