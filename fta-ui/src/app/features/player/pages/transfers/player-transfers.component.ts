import { Component } from "@angular/core";
import { PlayerTransfer } from "../../shared/player.models";
@Component({
  selector: "app-player-transfers",
  standalone: true,
  templateUrl: "./player-transfers.component.html",
  styleUrl: "./player-transfers.component.css",
})
export class PlayerTransfersComponent {
  showForm = false;
  destination = "";
  kind = "Permanent";
  filter = "All";
  selected: PlayerTransfer | null = null;
  items: PlayerTransfer[] = [
    {
      id: "TR-2024-018",
      fromTeam: "Nordstadt FC",
      toTeam: "Stuttgart United",
      date: "01 Jul 2024",
      type: "Permanent",
      fee: 1250000,
      status: "Accepted",
    },
    {
      id: "TR-2023-006",
      fromTeam: "Academy XI",
      toTeam: "Nordstadt FC",
      date: "15 Aug 2023",
      type: "Permanent",
      fee: 0,
      status: "Accepted",
    },
    {
      id: "TR-2026-021",
      fromTeam: "Stuttgart United",
      toTeam: "Rhein City",
      date: "02 Dec 2026",
      type: "Loan",
      fee: 0,
      status: "Under review",
    },
  ];
  get filtered() {
    return this.filter === "All"
      ? this.items
      : this.items.filter((x) => x.status === this.filter);
  }
  get pending() {
    return this.items.filter(
      (x) => x.status === "Opened" || x.status === "Under review",
    ).length;
  }
  get accepted() {
    return this.items.filter((x) => x.status === "Accepted").length;
  }
  add() {
    if (!this.destination.trim()) return;
    this.items.unshift({
      id: "TR-2026-" + (this.items.length + 22),
      fromTeam: "Stuttgart United",
      toTeam: this.destination,
      date: "05 Dec 2026",
      type: this.kind as "Permanent" | "Loan",
      fee: 0,
      status: "Opened",
    });
    this.destination = "";
    this.showForm = false;
  }
}
