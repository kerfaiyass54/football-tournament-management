import { Component } from "@angular/core";
import { PlayerContract } from "../../shared/player.models";
@Component({
  selector: "app-player-contracts",
  standalone: true,
  templateUrl: "./player-contracts.component.html",
  styleUrl: "./player-contracts.component.css",
})
export class PlayerContractsComponent {
  notice = false;
  contracts: PlayerContract[] = [
    {
      id: "CT-2024-001",
      team: "Stuttgart United",
      startDate: "01 Jul 2024",
      endDate: "30 Jun 2028",
      salary: 420000,
      bonus: 65000,
      status: "Active",
    },
    {
      id: "CT-2023-004",
      team: "Nordstadt FC",
      startDate: "15 Aug 2023",
      endDate: "30 Jun 2024",
      salary: 180000,
      bonus: 20000,
      status: "Expired",
    },
  ];
  get active() {
    return this.contracts[0];
  }
}
