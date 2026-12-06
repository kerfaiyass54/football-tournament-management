import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { RefereeWorkspaceApi, RefereeMatchDetails } from "../../core/referee-workspace.api";

@Component({
  selector: "app-referee-upcoming-matches",
  standalone: true,
  imports: [RouterLink],
  templateUrl: "./referee-upcoming-matches.component.html",
  styleUrl: "./referee-upcoming-matches.component.css",
})
export class RefereeUpcomingMatchesComponent implements OnInit {
  private readonly api = inject(RefereeWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  loading = false;
  error = "";
  refereeId = "";
  fixtures: { id: string; match: string; competition: string; date: string; venue: string; status: string; detail: string }[] = [];

  get venueCount(): number { return new Set(this.fixtures.map((fixture) => fixture.venue)).size; }
  get next7Days(): number { const now = new Date(); now.setHours(0,0,0,0); const end = new Date(now); end.setDate(now.getDate()+7); return this.fixtures.filter((fixture) => { const [year, month, day] = fixture.date.split(" · ")[0].split("-").map(Number); const date = new Date(year, month - 1, day); return date >= now && date <= end; }).length; }

  label(value: string | null | undefined): string {
    return (value ?? "").split("_").map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()).join(" ");
  }

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const refereeId = params.get("refereeId");
      this.refereeId = refereeId ?? "";
      if (!refereeId) {
        this.error = "Open this page from your referee workspace to view your assigned fixtures.";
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
