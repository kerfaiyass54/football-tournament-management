import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { forkJoin, of } from "rxjs";
import { catchError, map, switchMap } from "rxjs/operators";
import { TeamContractsService, TeamContract, TeamPlayerOption } from "../../core/team-contracts.service";
import { TeamRosterService } from "../../core/team-roster.service";

interface ContractRow { player: TeamPlayerOption; contract: TeamContract; }
@Component({
  selector: "app-team-contracts", standalone: true, imports: [CommonModule, FormsModule],
  templateUrl: "./team-contracts.component.html", styleUrl: "./team-contracts.component.css"
})
export class TeamContractsComponent implements OnInit {
  private readonly api = inject(TeamContractsService);
  private readonly rosterApi = inject(TeamRosterService);
  private readonly route = inject(ActivatedRoute);
  teams: Array<{id:string;name:string;city:string}> = [];
  teamId = ""; rows: ContractRow[] = []; loading = true; savingId = "";
  error = ""; query = ""; renewRow: ContractRow | null = null;
  durationByMonth = 12; yearStart = new Date().getFullYear();
  ngOnInit(): void {
    this.rosterApi.getTeams().subscribe({
      next: page => {
        this.teams = page.content ?? [];
        const requested = this.route.snapshot.paramMap.get("id");
        this.teamId = requested && this.teams.some(t => t.id === requested) ? requested : (this.teams[0]?.id ?? "");
        if (this.teamId) this.load();
        else { this.loading = false; this.error = "No teams are available."; }
      },
      error: () => { this.loading = false; this.error = "Unable to load teams."; }
    });
  }
  selectTeam(id: string): void { this.teamId = id; this.load(); }
  load(): void {
    if (!this.teamId) return;
    this.loading = true; this.error = "";
    this.api.getPlayers(this.teamId).pipe(
      map(page => page.content ?? []),
      switchMap(players => players.length ? forkJoin(players.map(player =>
        this.api.getContracts(player.id).pipe(catchError(() => of([] as TeamContract[])),
          map(contracts => contracts.map(contract => ({ player, contract }))))
      )) : of([])),
      map(groups => groups.flat())
    ).subscribe({
      next: rows => { this.rows = rows; this.loading = false; },
      error: () => { this.loading = false; this.error = "Contract records could not be loaded."; }
    });
  }
  get filtered(): ContractRow[] {
    const q = this.query.trim().toLowerCase();
    return this.rows.filter(row => !q || row.player.name.toLowerCase().includes(q) || row.contract.contractStatus.toLowerCase().includes(q));
  }
  openRenew(row: ContractRow): void {
    this.renewRow = row; this.durationByMonth = row.contract.durationByMonth;
    this.yearStart = Math.max(new Date().getFullYear(), row.contract.yearStart);
  }
  renew(): void {
    const row = this.renewRow;
    if (!row || !row.contract.renewable || this.savingId) return;
    this.savingId = row.contract.id; this.error = "";
    this.api.renew(row.player.id, row.contract.id, this.durationByMonth, this.yearStart).subscribe({
      next: () => { this.savingId = ""; this.renewRow = null; this.load(); },
      error: () => { this.savingId = ""; this.error = "Renewal was rejected. Check contract eligibility and the requested terms."; }
    });
  }
  label(value: string): string { return (value ?? "").replace(/_/g," ").toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()); }
}
