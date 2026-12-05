import { Component } from "@angular/core";
@Component({
  selector: "app-builder-stadiums-page",
  standalone: true,
  templateUrl: "./stadiums-page.html",
  styleUrl: "./stadiums-page.css",
})
export class StadiumsPage {
  readonly stadiums = [
    {
      id: "STD-001",
      name: "Central Arena",
      city: "Stuttgart",
      capacity: "32,500",
      condition: "Excellent",
      readiness: "Match ready",
      inspection: "02 Dec 2026",
    },
    {
      id: "STD-014",
      name: "North Park Stadium",
      city: "Stuttgart",
      capacity: "18,200",
      condition: "Good",
      readiness: "Match ready",
      inspection: "28 Nov 2026",
    },
    {
      id: "STD-022",
      name: "Riverside Ground",
      city: "Esslingen",
      capacity: "12,800",
      condition: "Fair",
      readiness: "Maintenance",
      inspection: "18 Nov 2026",
    },
  ];
}
