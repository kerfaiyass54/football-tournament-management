import { Component } from "@angular/core";
@Component({
  selector: "app-referee-tournaments",
  standalone: true,
  templateUrl: "./referee-tournaments.component.html",
  styleUrl: "./referee-tournaments.component.css",
})
export class RefereeTournamentsComponent {
  readonly tournaments = [
    {
      name: "Continental Premier League",
      format: "League",
      season: "2026 / 2027",
      matches: 18,
      status: "Active",
    },
    {
      name: "North District Cup",
      format: "Knockout cup",
      season: "2026 / 2027",
      matches: 8,
      status: "Active",
    },
    {
      name: "Regional Youth Championship",
      format: "Youth league",
      season: "2026 / 2027",
      matches: 6,
      status: "Registration open",
    },
  ];
}
