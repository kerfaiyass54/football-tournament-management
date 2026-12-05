import { Component } from "@angular/core";
@Component({
  selector: "app-builder-operations-page",
  standalone: true,
  templateUrl: "./operations-page.html",
  styleUrl: "./operations-page.css",
})
export class OperationsPage {
  readonly workOrders = [
    {
      id: "WO-2048",
      task: "Floodlight inspection",
      venue: "Central Arena",
      category: "Electrical safety",
      due: "10 Dec 2026",
      assignee: "Technical team A",
      status: "In progress",
    },
    {
      id: "WO-2049",
      task: "Pitch drainage assessment",
      venue: "Riverside Ground",
      category: "Pitch maintenance",
      due: "12 Dec 2026",
      assignee: "Grounds crew",
      status: "Open",
    },
    {
      id: "WO-2041",
      task: "Stand cleaning",
      venue: "North Park Stadium",
      category: "Cleaning",
      due: "05 Dec 2026",
      assignee: "Venue services",
      status: "Completed",
    },
    {
      id: "WO-2052",
      task: "Fire safety review",
      venue: "Westfield Park",
      category: "Compliance",
      due: "16 Dec 2026",
      assignee: "Safety inspector",
      status: "Priority",
    },
  ];
}
