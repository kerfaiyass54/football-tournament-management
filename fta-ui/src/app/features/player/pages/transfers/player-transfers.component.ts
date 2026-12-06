import { CommonModule } from "@angular/common";
import { Component } from "@angular/core";

@Component({
  selector: "app-player-transfers",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./player-transfers.component.html",
  styleUrl: "./player-transfers.component.css",
})
export class PlayerTransfersComponent {
  readonly backendGap = "The current Player service does not expose a player-scoped transfer-offer list or accept/refuse endpoint. The team transfer API is team-scoped and cannot safely be reused as a player inbox.";
}
