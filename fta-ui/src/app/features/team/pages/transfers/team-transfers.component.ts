import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { RevealDirective } from "../../shared/reveal.directive";
import { TeamTransferService } from "../../core/team-transfer.service";
import {
  TeamOption,
  TeamTransferRecord,
  TransferStatus,
} from "../../core/team-transfer.models";
import { TeamTransferWizardComponent } from "./team-transfer-wizard.component";

@Component({
  selector: "app-team-transfers",
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RevealDirective,
    TeamTransferWizardComponent,
  ],
  templateUrl: "./team-transfers.component.html",
  styleUrl: "./team-transfers.component.css",
})
export class TeamTransfersComponent implements OnInit {
  private readonly transferService = inject(TeamTransferService);
  private readonly route = inject(ActivatedRoute);
  teams: TeamOption[] = [];
  selectedTeamId = "";
  transfers: TeamTransferRecord[] = [];
  loading = true;
  loadingTransfers = false;
  wizardOpen = false;
  error = "";
  search = "";
  statusFilter = "ALL";
  page = 1;
  readonly pageSize = 10;
  decidingId = "";

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => this.loadTeams(params.get("id")));
  }

  private loadTeams(routeTeamId: string | null): void {
    this.loading = true;
    this.error = "";
    this.transferService.getTeams().subscribe({
      next: (response) => {
        this.teams = response.content ?? [];
        this.loading = false;
        const selected =
          routeTeamId && this.teams.some((team) => team.id === routeTeamId)
            ? routeTeamId
            : (this.teams[0]?.id ?? "");
        if (selected) this.selectTeam(selected);
        else this.error = "No teams are available yet.";
      },
      error: () => {
        this.loading = false;
        this.error = "Unable to load teams. Check the Team service connection.";
      },
    });
  }

  selectTeam(teamId: string): void {
    if (!teamId) return;
    this.selectedTeamId = teamId;
    this.loadingTransfers = true;
    this.error = "";
    this.page = 1;
    this.transferService.getTransfers(teamId).subscribe({
      next: (response) => {
        this.transfers = response.content ?? [];
        this.loadingTransfers = false;
      },
      error: () => {
        this.loadingTransfers = false;
        this.error = "Unable to load transfer records.";
      },
    });
  }

  get filteredTransfers(): TeamTransferRecord[] {
    const query = this.search.trim().toLowerCase();
    return this.transfers.filter(
      (transfer) =>
        (!query ||
          (transfer.playerName ?? "Unknown player").toLowerCase().includes(query) ||
          (transfer.playerNationality ?? "").toLowerCase().includes(query) ||
          (transfer.playerPosition ?? "").toLowerCase().includes(query)) &&
        (this.statusFilter === "ALL" || transfer.status === this.statusFilter),
    );
  }

  get pageItems(): TeamTransferRecord[] {
    const start = (this.page - 1) * this.pageSize;
    return this.filteredTransfers.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.max(
      1,
      Math.ceil(this.filteredTransfers.length / this.pageSize),
    );
  }
  get openCount(): number {
    return this.transfers.filter((item) =>
      ["OPENED", "PROPOSED", "NEGOTIATING"].includes(item.status),
    ).length;
  }
  get acceptedCount(): number {
    return this.transfers.filter((item) => item.status === "ACCEPTED").length;
  }
  get completedCount(): number {
    return this.transfers.filter((item) => item.status === "COMPLETED").length;
  }
  get totalValue(): number {
    return this.transfers
      .filter(
        (item) =>
          item.currency === "EUR" &&
          !["CANCELLED", "REFUSED", "REJECTED"].includes(item.status),
      )
      .reduce((sum, item) => sum + Number(item.transferFee || 0), 0);
  }

  initials(name: string): string {
    return name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }

  statusLabel(status: TransferStatus): string {
    return status.split("_").map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()).join(" ");
  }

  decide(transfer: TeamTransferRecord, action: "PAY" | "CLOSE"): void {
    if (transfer.status !== "ACCEPTED" || this.decidingId) return;
    this.decidingId = transfer.id;
    this.error = "";
    this.transferService
      .decide(this.selectedTeamId, transfer.id, action)
      .subscribe({
        next: () => {
          this.decidingId = "";
          this.selectTeam(this.selectedTeamId);
        },
        error: () => {
          this.decidingId = "";
          this.error =
            "The transfer decision could not be completed. Only accepted offers can be paid or closed.";
        },
      });
  }

  onWizardSubmitted(): void {
    this.wizardOpen = false;
    this.selectTeam(this.selectedTeamId);
  }
  changePage(next: number): void {
    this.page = Math.max(1, Math.min(this.totalPages, next));
  }
}
