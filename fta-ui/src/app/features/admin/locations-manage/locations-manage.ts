import { Component } from "@angular/core";
@Component({
  selector: "app-locations-manage",
  standalone: true,
  templateUrl: "./locations-manage.html",
  styleUrl: "./locations-manage.css",
})
export class LocationsManage {
  readonly locations = [
    {
      id: "LOC-001",
      name: "Neckar Arena",
      type: "Stadium",
      city: "Stuttgart",
      capacity: "32,500",
      builder: "ArenaWorks GmbH",
      status: "Match ready",
    },
    {
      id: "LOC-014",
      name: "North Park Training Centre",
      type: "Training facility",
      city: "Ludwigsburg",
      capacity: "4 fields",
      builder: "PitchPro Services",
      status: "Available",
    },
    {
      id: "LOC-022",
      name: "Riverside Ground",
      type: "Stadium",
      city: "Esslingen",
      capacity: "12,800",
      builder: "SportBuild Süd",
      status: "Maintenance",
    },
  ];
}
