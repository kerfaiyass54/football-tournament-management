import { Component } from "@angular/core";
import { PlayerProfile } from "../../shared/player.models";
@Component({
  selector: "app-player-details",
  standalone: true,
  templateUrl: "./player-details.component.html",
  styleUrl: "./player-details.component.css",
})
export class PlayerDetailsComponent {
  profile: PlayerProfile = {
    id: "PLY-024",
    name: "Alex Morgan",
    shirtNumber: 9,
    position: "Forward",
    nationality: "German",
    dateOfBirth: "14 Mar 2002",
    heightCm: 184,
    preferredFoot: "Right",
    currentTeam: "Stuttgart United",
    joinedAt: "01 Jul 2024",
    appearances: 42,
    goals: 18,
    assists: 7,
    status: "Available",
  };
}
