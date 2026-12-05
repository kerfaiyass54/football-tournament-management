import { Component } from "@angular/core";
@Component({
  selector: "app-players-manage",
  standalone: true,
  templateUrl: "./players-manage.html",
  styleUrl: "./players-manage.css",
})
export class PlayersManage {
  readonly players = [
    {
      id: "PLY-024",
      name: "Alex Morgan",
      position: "Forward",
      nationality: "German",
      team: "Stuttgart United",
      ability: 86,
      value: "€18.5M",
      status: "Available",
    },
    {
      id: "PLY-011",
      name: "Jordan Mitchell",
      position: "Midfielder",
      nationality: "English",
      team: "Stuttgart United",
      ability: 82,
      value: "€12.0M",
      status: "Available",
    },
    {
      id: "PLY-036",
      name: "Daniel Lewis",
      position: "Defender",
      nationality: "German",
      team: "Northside Athletic",
      ability: 78,
      value: "€7.2M",
      status: "Injured",
    },
    {
      id: "PLY-052",
      name: "Marco Silva",
      position: "Goalkeeper",
      nationality: "Portuguese",
      team: "Riverside FC",
      ability: 80,
      value: "€8.4M",
      status: "Suspended",
    },
  ];
}
