import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { OrganizerWorkspaceApi } from "../../core/organizer-workspace.api";

interface TeamOption { id: string; name: string; city: string; playerCount: number; status: string; }
interface TournamentOption { id: string; name: string; teamIds: string[]; status: string; capacity: number; }

@Component({
  selector: "app-organizer-teams",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./organizer-teams.component.html",
  styleUrl: "./organizer-teams.component.css",
})
export class OrganizerTeamsComponent implements OnInit {
  private readonly api = inject(OrganizerWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);
  organizerId = "";
  tournaments: TournamentOption[] = [];
  selectedTournamentId = "";
  items: TeamOption[] = [];
  assignedIds = new Set<string>();
  search = "";
  statusFilter = "All";
  loading = false;
  error = "";
  success = "";
  assigningId = "";

  ngOnInit(): void {
    this.organizerId = this.actorIdentity.resolve("organizer", this.route.snapshot.queryParamMap.get("organizerId")) ?? "";
    if (!this.organizerId) { this.error = "Open team assignment from your organizer workspace to manage tournament registrations."; return; }
    this.loading = true;
    this.api.tournaments().subscribe({
      next: (rows) => {
        this.tournaments = (rows as any[] ?? []).filter((row) => String(row.organizerId) === this.organizerId).map((row) => ({
          id: String(row.id), name: row.name, teamIds: row.teamIds ?? [], status: row.status, capacity: Number(row.nbrTeams ?? 0),
        }));
        this.selectedTournamentId = this.tournaments[0]?.id ?? "";
        this.loadTeams();
      },
      error: () => { this.loading = false; this.error = "Organizer tournaments could not be loaded."; },
    });
  }

  get selectedTournament(): TournamentOption | undefined { return this.tournaments.find((item) => item.id === this.selectedTournamentId); }
  get filtered(): TeamOption[] {
    return this.items.filter((team) =>
      (team.name + " " + team.city).toLowerCase().includes(this.search.toLowerCase()) &&
      (this.statusFilter === "All" || (this.statusFilter === "Assigned" ? this.assignedIds.has(team.id) : !this.assignedIds.has(team.id))));
  }
  get totalPlayers(): number { return this.items.reduce((sum, team) => sum + team.playerCount, 0); }

  loadTeams(): void {
    if (!this.selectedTournamentId) { this.items = []; this.loading = false; return; }
    this.loading = true; this.error = "";
    this.api.searchTeams({ page: 0, size: 100 }).subscribe({
      next: (response: any) => {
        const rows = Array.isArray(response) ? response : response?.content ?? [];
        this.items = rows.map((row: any) => ({
          id: String(row.id), name: row.name ?? "Unnamed team", city: row.city ?? "—",
          playerCount: Number(row.playerCount ?? row.playerIds?.length ?? row.players?.length ?? 0), status: row.status ?? "Registered",
        }));
        this.assignedIds = new Set(this.selectedTournament?.teamIds ?? []);
        this.loading = false;
      },
      error: () => { this.loading = false; this.error = "Team directory could not be loaded."; },
    });
  }

  selectTournament(id: string): void {
    this.selectedTournamentId = id;
    this.loadTeams();
  }

  assign(team: TeamOption): void {
    if (!this.selectedTournamentId || this.assignedIds.has(team.id) || this.assigningId) return;
    this.assigningId = team.id; this.error = ""; this.success = "";
    this.api.assignTeam(this.selectedTournamentId, team.id).subscribe({
      next: (tournament: any) => {
        const selected = this.selectedTournament;
        if (selected) selected.teamIds = tournament.teamIds ?? [...selected.teamIds, team.id];
        this.assignedIds = new Set(selected?.teamIds ?? []);
        this.assigningId = "";
        this.success = `${team.name} assigned to ${selected?.name}.`;
      },
      error: () => { this.assigningId = ""; this.error = "Team assignment was rejected. Check tournament capacity and registration status."; },
    });
  }
}
