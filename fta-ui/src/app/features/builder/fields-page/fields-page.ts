import { Component } from "@angular/core";
@Component({
  selector: "app-builder-fields-page",
  standalone: true,
  templateUrl: "./fields-page.html",
  styleUrl: "./fields-page.css",
})
export class FieldsPage {
  readonly fields = [
    {
      id: "FLD-001",
      name: "Main Pitch",
      stadium: "Central Arena",
      surface: "Natural grass",
      dimensions: "105 × 68 m",
      status: "Available",
    },
    {
      id: "FLD-002",
      name: "Training Pitch A",
      stadium: "Central Arena",
      surface: "Hybrid grass",
      dimensions: "100 × 64 m",
      status: "Available",
    },
    {
      id: "FLD-014",
      name: "Community Field 2",
      stadium: "North Park Stadium",
      surface: "Artificial turf",
      dimensions: "95 × 60 m",
      status: "Maintenance",
    },
    {
      id: "FLD-022",
      name: "Academy Pitch",
      stadium: "Riverside Ground",
      surface: "Natural grass",
      dimensions: "90 × 55 m",
      status: "Reserved",
    },
  ];
}
