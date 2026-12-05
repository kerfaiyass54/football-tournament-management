import { Component } from "@angular/core";
@Component({
  selector: "app-referee-upcoming-matches",
  standalone: true,
  templateUrl: "./referee-upcoming-matches.component.html",
  styleUrl: "./referee-upcoming-matches.component.css",
})
export class RefereeUpcomingMatchesComponent {
  readonly fixtures = [
    {
      match: "Stuttgart United vs Riverside FC",
      competition: "Continental Premier League",
      date: "12 Dec · 18:30",
      venue: "Central Arena",
      status: "Confirmed",
      detail: "Fourth official briefing at 17:45",
    },
    {
      match: "Northside Athletic vs Old Town FC",
      competition: "Continental Premier League",
      date: "13 Dec · 15:00",
      venue: "North Park",
      status: "Confirmed",
      detail: "Pre-match inspection at 14:15",
    },
    {
      match: "Westfield vs East Borough",
      competition: "North District Cup",
      date: "19 Dec · 19:00",
      venue: "Westfield Park",
      status: "Awaiting confirmation",
      detail: "Assignment pending organizer approval",
    },
  ];
}
