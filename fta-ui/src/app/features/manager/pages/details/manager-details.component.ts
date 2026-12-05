import { Component } from "@angular/core";
import { ManagerProfile } from "../../shared/manager.models";
@Component({
  selector: "app-manager-details",
  standalone: true,
  templateUrl: "./manager-details.component.html",
  styleUrl: "./manager-details.component.css",
})
export class ManagerDetailsComponent {
  profile: ManagerProfile = {
    id: "MGR-001",
    name: "Julian Meyer",
    email: "julian.meyer@example.com",
    nationality: "German",
    experienceYears: 12,
    license: "UEFA Pro",
    currentTeam: "Stuttgart United",
    role: "Head Coach",
    joinedAt: "01 Jul 2024",
    winRate: 68,
    matchesManaged: 184,
    trophies: 4,
    status: "Active",
  };
}
