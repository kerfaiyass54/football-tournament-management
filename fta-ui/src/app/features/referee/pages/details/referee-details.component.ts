import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { forkJoin } from "rxjs";
import { RefereeMatchDetails, RefereeWorkspaceApi } from "../../core/referee-workspace.api";

@Component({
  selector: "app-referee-details",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./referee-details.component.html",
  styleUrl: "./referee-details.component.css",
})
export class RefereeDetailsComponent implements OnInit {
  private readonly api = inject(RefereeWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  refereeId = "";
  profile: { name: string; nationality: string } | null = null;
  matches: RefereeMatchDetails[] = [];
  loading = false;
  error = "";
  readonly metrics: { label: string; value: string; note: string; icon: string }[] = [];

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      this.refereeId = params.get("refereeId") ?? "";
      if (!this.refereeId) { this.error = "Open the referee profile from your referee workspace to review your officiating record."; return; }
      this.load();
    });
  }

  load(): void {
    this.loading = true; this.error = "";
    forkJoin({ profile: this.api.referee(this.refereeId), matches: this.api.assignedMatches(this.refereeId) }).subscribe({
      next: ({ profile, matches }) => {
        this.profile = { name: profile?.name ?? "Referee", nationality: profile?.nationality ?? "Nationality not provided" };
        this.matches = matches ?? [];
        const completed = this.matches.filter((match) => match.status === "COMPLETED").length;
        const upcoming = this.matches.filter((match) => match.status === "SCHEDULED" || match.status === "POSTPONED").length;
        const live = this.matches.filter((match) => match.status === "IN_PROGRESS").length;
        this.metrics.splice(0, this.metrics.length,
          { label: "Assigned matches", value: String(this.matches.length), note: "Total fixtures assigned", icon: "bi-flag" },
          { label: "Completed", value: String(completed), note: "Final reports recorded", icon: "bi-check2-circle" },
          { label: "Upcoming duties", value: String(upcoming), note: "Scheduled or postponed", icon: "bi-calendar-event" },
          { label: "Live matches", value: String(live), note: "Currently in progress", icon: "bi-broadcast" },
        );
        this.loading = false;
      },
      error: () => { this.loading = false; this.error = "Referee profile or assignment records could not be loaded."; },
    });
  }

  get initials(): string {
    return (this.profile?.name ?? "RF").split(" ").map((part) => part[0] ?? "").join("").slice(0, 2).toUpperCase();
  }
  get venues(): number { return new Set(this.matches.map((match) => match.stadiumName).filter(Boolean)).size; }
  get tournaments(): number { return new Set(this.matches.map((match) => match.tournamentName).filter(Boolean)).size; }
  get completed(): number { return this.matches.filter((match) => match.status === "COMPLETED").length; }
}
