import { Component } from "@angular/core";
@Component({
  selector: "app-player-performance",
  standalone: true,
  templateUrl: "./player-performance.component.html",
  styleUrl: "./player-performance.component.css",
})
export class PlayerPerformanceComponent {
  months = [
    { name: "Jul", goals: 2, assists: 1 },
    { name: "Aug", goals: 3, assists: 1 },
    { name: "Sep", goals: 1, assists: 2 },
    { name: "Oct", goals: 4, assists: 0 },
    { name: "Nov", goals: 2, assists: 1 },
    { name: "Dec", goals: 3, assists: 2 },
  ];
  attributes = [
    { name: "Finishing", value: 88 },
    { name: "Pace", value: 84 },
    { name: "Ball control", value: 81 },
    { name: "Positioning", value: 90 },
    { name: "Work rate", value: 86 },
  ];
  matches = [
    {
      opponent: "Rhein City",
      competition: "League",
      date: "02 Dec 2026",
      minutes: 90,
      goals: 1,
      assists: 1,
      rating: "9.1",
    },
    {
      opponent: "Bavaria 04",
      competition: "Cup",
      date: "27 Nov 2026",
      minutes: 82,
      goals: 2,
      assists: 0,
      rating: "8.8",
    },
    {
      opponent: "Westfalen SC",
      competition: "League",
      date: "20 Nov 2026",
      minutes: 90,
      goals: 0,
      assists: 1,
      rating: "7.9",
    },
  ];
}
