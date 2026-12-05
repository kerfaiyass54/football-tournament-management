import { Component } from "@angular/core";
@Component({
  selector: "app-referee-matches",
  standalone: true,
  templateUrl: "./referee-matches.component.html",
  styleUrl: "./referee-matches.component.css",
})
export class RefereeMatchesComponent {
  readonly matches = [
    {
      match: "Stuttgart United vs Riverside FC",
      competition: "Continental Premier League",
      date: "06 Dec 2026",
      result: "2 – 1",
      report: "Submitted",
    },
    {
      match: "East Borough vs Northside Athletic",
      competition: "Continental Premier League",
      date: "29 Nov 2026",
      result: "0 – 0",
      report: "Submitted",
    },
    {
      match: "Old Town FC vs Westfield",
      competition: "North District Cup",
      date: "22 Nov 2026",
      result: "1 – 3",
      report: "Draft",
    },
  ];
}
