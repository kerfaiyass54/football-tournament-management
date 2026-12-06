import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { forkJoin, of } from "rxjs";
import { catchError, map } from "rxjs/operators";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { PlayerContract } from "../../shared/player.models";
import { PlayerWorkspaceApi } from "../../core/player-workspace.api";

@Component({
  selector: "app-player-contracts",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./player-contracts.component.html",
  styleUrl: "./player-contracts.component.css",
})
export class PlayerContractsComponent implements OnInit {
  private readonly api = inject(PlayerWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);
  loading = false;
  error = "";
  notice = false;
  contracts: PlayerContract[] = [];

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const playerId = this.actorIdentity.resolve("player", params.get("playerId"));
      this.load(playerId);
    });
  }

  private load(playerId: string): void {
    this.loading = true;
    this.error = "";
    this.api.contracts(playerId).subscribe({
      next: (rows) => {
        const records = rows ?? [];
        if (!records.length) {
          this.contracts = [];
          this.loading = false;
          return;
        }
        forkJoin(records.map((record: any) =>
          (record.teamId ? this.api.team(String(record.teamId)) : of(null)).pipe(
            catchError(() => of(null)),
            map((team: any) => this.toContract(record, team)),
          ),
        )).subscribe({
          next: (contracts) => { this.contracts = contracts.sort((a, b) => b.startDate.localeCompare(a.startDate)); this.loading = false; },
          error: () => { this.loading = false; this.error = "Contract records could not be resolved."; },
        });
      },
      error: () => { this.loading = false; this.error = "Contracts could not be loaded from the Player service."; },
    });
  }

  private toContract(record: any, team: any): PlayerContract {
    const year = Number(record.yearStart ?? new Date().getFullYear());
    const end = new Date(year, 0, 1);
    end.setMonth(end.getMonth() + Number(record.durationByMonth ?? 0));
    const status = String(record.contractStatus ?? "").toUpperCase();
    const normalizedStatus: PlayerContract["status"] =
      status.includes("ACTIVE") || status.includes("SIGNED") ? "Active" :
      status.includes("PENDING") || status.includes("CREATED") ? "Pending" : "Expired";
    return {
      id: String(record.id),
      team: team?.name ?? "Team information unavailable",
      startDate: new Date(year, 0, 1).toLocaleDateString("en-GB"),
      endDate: end.toLocaleDateString("en-GB"),
      salary: Number(record.salary ?? 0),
      bonus: 0,
      status: normalizedStatus,
    };
  }

  get active(): PlayerContract {
    return this.contracts.find((contract) => contract.status === "Active") ?? this.contracts[0] ?? {
      id: "", team: "No active agreement", startDate: "—", endDate: "—", salary: 0, bonus: 0, status: "Expired",
    };
  }
}
