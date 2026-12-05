import { Component } from "@angular/core";
@Component({
  selector: "app-referees-manage",
  standalone: true,
  templateUrl: "./referees-manage.html",
  styleUrl: "./referees-manage.css",
})
export class RefereesManage {
  readonly referees = [
    {
      id: "REF-0248",
      name: "Daniel Weber",
      grade: "National · Level 1",
      region: "Baden-Württemberg",
      matches: 148,
      rating: "4.9",
      status: "Available",
    },
    {
      id: "REF-0312",
      name: "Sarah Hoffmann",
      grade: "National · Level 2",
      region: "Bavaria",
      matches: 96,
      rating: "4.8",
      status: "Assigned",
    },
    {
      id: "REF-0186",
      name: "Lukas Fischer",
      grade: "Regional · Level 1",
      region: "Hesse",
      matches: 72,
      rating: "4.7",
      status: "License review",
    },
  ];
}
