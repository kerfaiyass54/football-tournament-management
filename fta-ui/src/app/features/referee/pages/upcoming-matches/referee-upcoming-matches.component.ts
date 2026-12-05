import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { RefereeWorkspaceApi, RefereeMatchDetails } from "../../core/referee-workspace.api";

@Component({
  selector: "app-referee-upcoming-matches",
  standalone: true,
  templateUrl: "./referee-upcoming-matches.component.html",
  styleUrl: "./referee-upcoming-matches.component.css",
})
export class RefereeUpcomingMatchesComponent implements OnInit {
  private readonly api = inject(RefereeWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  loading = false;
  error = "";
  fixtures: { id: string; match: string; competition: string; date: string; venue: string; status: string; detail: string }[] = [];

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const refereeId = params.get("refereeId");
      if (!refereeId) {
        this.error = "Open this page with a refereeId query parameter to load assigned fixtures.";
        return;
      }
      this.loading = true;
      this.api.assignedMatches(refereeId).subscribe({
        next: (matches: RefereeMatchDetails[]) => {
          this.fixtures = matches.filter((match) => match.status === "SCHEDULED" || match.status === "POSTPONED").map((match) => ({
            id: match.id,
            match: `${match.homeTeamName} vs ${match.awayTeamName}`,
            competition: match.tournamentName,
            date: `${match.date} · ${match.time}`,
            venue: match.stadiumName,
            status: match.status,
            detail: match.round ?? "Assigned fixture",
          }));
          this.loading = false;
        },
        error: () => { this.loading = false; this.error = "Assigned fixtures could not be loaded."; },
      });
    });
  }
}
