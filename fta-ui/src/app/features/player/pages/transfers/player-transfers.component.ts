import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { PlayerTransferService } from "../../core/player-transfer.service";
import {
  PlayerTransferRecord,
  PlayerTransferStatus,
} from "../../core/player-transfer.models";

@Component({
  selector: "app-player-transfers",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./player-transfers.component.html",
  styleUrl: "./player-transfers.component.css",
})
export class PlayerTransfersComponent implements OnInit {
  private readonly transferService = inject(PlayerTransferService);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);
  private readonly actorIdentity = inject(ActorIdentityService);
  playerId = "";
  transfers: PlayerTransferRecord[] = [];
  loading = false;
  error = "";
  decidingId = "";
  filter = "ALL";

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get("id") ?? this.actorIdentity.resolve("player", this.actorIdentity.resolve("player", this.route.snapshot.queryParamMap.get("playerId")));
      if (id) {
        this.playerId = id;
        this.loadTransfers();
      }
    });
  }

  loadTransfers(): void {
    const id = this.playerId.trim();
    if (!id) {
      this.error = "Open this page from your player profile to load its transfer offers.";
      return;
    }
    this.loading = true;
    this.error = "";
    this.transferService.getTransfers(id).subscribe({
      next: (transfers) => {
        this.transfers = transfers ?? [];
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = "Unable to load transfer offers for the selected player profile.";
      },
    });
  }

  get filteredTransfers(): PlayerTransferRecord[] {
    return this.filter === "ALL"
      ? this.transfers
      : this.transfers.filter((item) => item.status === this.filter);
  }
  get pending(): number {
    return this.transfers.filter((item) =>
      ["OPENED", "PROPOSED", "NEGOTIATING"].includes(item.status),
    ).length;
  }
  get accepted(): number {
    return this.transfers.filter((item) => item.status === "ACCEPTED").length;
  }
  get completed(): number {
    return this.transfers.filter((item) => item.status === "COMPLETED").length;
  }
  canRespond(transfer: PlayerTransferRecord): boolean {
    return ["OPENED", "PROPOSED", "NEGOTIATING"].includes(transfer.status);
  }

  decide(transfer: PlayerTransferRecord, accepted: boolean): void {
    if (!this.canRespond(transfer) || this.decidingId) return;
    this.decidingId = transfer.id;
    this.error = "";
    this.transferService
      .decide(this.playerId, transfer.id, accepted)
      .subscribe({
        next: (updated) => {
          this.transfers = this.transfers.map((item) =>
            item.id === updated.id ? updated : item,
          );
          this.decidingId = "";
        },
        error: () => {
          this.decidingId = "";
          this.error =
            "Your decision could not be saved. The offer may already have been processed.";
        },
      });
  }

  statusLabel(status: PlayerTransferStatus): string {
    return status.split("_").map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()).join(" ");
  }
}
