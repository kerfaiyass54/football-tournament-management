import { Component } from "@angular/core";
@Component({
  selector: "app-teams-manage",
  standalone: true,
  templateUrl: "./teams-manage.html",
  styleUrl: "./teams-manage.css",
})
export class TeamsManage {
  readonly teams = [
    {
      id: "TEAM-001",
      name: "Stuttgart United",
      city: "Stuttgart",
      rank: 3,
      players: 26,
      manager: "Julian Meyer",
      stadium: "Neckar Arena",
      budget: "€24.5M",
      status: "Active",
    },
    {
      id: "TEAM-002",
      name: "Riverside FC",
      city: "Esslingen",
      rank: 5,
      players: 24,
      manager: "Oliver Brandt",
      stadium: "Riverside Ground",
      budget: "€18.2M",
      status: "Active",
    },
    {
      id: "TEAM-003",
      name: "Northside Athletic",
      city: "Ludwigsburg",
      rank: 8,
      players: 22,
      manager: "Thomas Keller",
      stadium: "North Park",
      budget: "€12.8M",
      status: "Pending",
    },
  ];
}
