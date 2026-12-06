import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { ManagerTeamWorkspace, ManagerWorkspaceApi } from "../../core/manager-workspace.api";

@Component({
  selector: "app-manager-squad-live",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./manager-squad-live.component.html",
  styleUrl: "./manager-squad-live.component.css",
})
export class ManagerSquadLiveComponent implements OnInit {
  private readonly api = inject(ManagerWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  managerId = "";
  teams: ManagerTeamWorkspace[] = [];
  selectedTeamId = "";
  matches: any[] = [];
  selectedMatchId = "";
  formation = "4-3-3";
  startingIds: string[] = [];
  benchIds: string[] = [];
  loading = false;
  saving = false;
  error = "";
  success = "";

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      this.managerId = params.get("managerId") ?? "";
      if (!this.managerId) { this.error = "Open squad management with a managerId query parameter."; return; }
      this.loadTeams();
    });
  }

  get selectedTeam(): ManagerTeamWorkspace | undefined { return this.teams.find((team) => team.teamId === this.selectedTeamId); }
  get players() { return this.selectedTeam?.players ?? []; }
  get startingPlayers() { return this.players.filter((player) => this.startingIds.includes(player.id)); }
  get benchPlayers() { return this.players.filter((player) => this.benchIds.includes(player.id)); }
  get availablePlayers() { return this.players.filter((player) => !this.startingIds.includes(player.id) && !this.benchIds.includes(player.id)); }

  loadTeams(): void {
    this.loading = true; this.error = "";
    this.api.teamsForManager(this.managerId).subscribe({
      next: (teams) => {
        this.teams = teams ?? [];
        this.selectedTeamId = this.teams[0]?.teamId ?? "";
        this.loading = false;
        if (this.selectedTeamId) this.loadMatches();
      },
      error: () => { this.loading = false; this.error = "Your team roster could not be loaded."; },
    });
  }

  selectTeam(teamId: string): void {
    this.selectedTeamId = teamId; this.startingIds = []; this.benchIds = [];
    this.selectedMatchId = ""; this.matches = [];
    this.loadMatches();
  }

  private loadMatches(): void {
    if (!this.selectedTeamId) return;
    this.api.schedule(this.selectedTeamId).subscribe({
      next: (matches) => {
        this.matches = (matches ?? []).filter((match) => match.status === "SCHEDULED" || match.status === "POSTPONED");
        this.selectedMatchId = this.matches[0]?.id ?? "";
        if (this.selectedMatchId) this.loadLineup();
      },
      error: () => this.error = "Upcoming team fixtures could not be loaded.",
    });
  }

  selectMatch(matchId: string): void {
    this.selectedMatchId = matchId; this.startingIds = []; this.benchIds = [];
    this.loadLineup();
  }

  private loadLineup(): void {
    if (!this.selectedTeamId || !this.selectedMatchId) return;
    this.api.lineup(this.selectedTeamId, this.selectedMatchId).subscribe({
      next: (lineup) => {
        this.formation = lineup.formation;
        this.startingIds = lineup.startingPlayers.map((player) => player.id);
        this.benchIds = lineup.benchPlayers.map((player) => player.id);
      },
      error: () => { this.startingIds = []; this.benchIds = []; },
    });
  }

  setStarting(playerId: string): void {
    if (this.startingIds.includes(playerId)) {
      this.startingIds = this.startingIds.filter((id) => id !== playerId);
      return;
    }
    if (this.startingIds.length >= 11) { this.error = "The starting lineup can contain exactly 11 players."; return; }
    this.benchIds = this.benchIds.filter((id) => id !== playerId);
    this.startingIds = [...this.startingIds, playerId];
    this.error = "";
  }

  setBench(playerId: string): void {
    if (this.benchIds.includes(playerId)) {
      this.benchIds = this.benchIds.filter((id) => id !== playerId);
      return;
    }
    if (this.benchIds.length >= 12) { this.error = "The matchday bench is limited to 12 players."; return; }
    this.startingIds = this.startingIds.filter((id) => id !== playerId);
    this.benchIds = [...this.benchIds, playerId];
    this.error = "";
  }

  saveLineup(): void {
    if (this.startingIds.length !== 11 || !this.selectedTeamId || !this.selectedMatchId || this.saving) {
      this.error = "Select exactly 11 starting players and a scheduled fixture.";
      return;
    }
    this.saving = true; this.error = ""; this.success = "";
    this.api.saveLineup(this.selectedTeamId, this.selectedMatchId, {
      formation: this.formation,
      startingPlayerIds: this.startingIds,
      benchPlayerIds: this.benchIds,
    }).subscribe({
      next: () => { this.saving = false; this.success = "Matchday lineup and bench saved."; this.loadTeams(); },
      error: () => { this.saving = false; this.error = "Lineup could not be saved. Check roster membership and fixture status."; },
    });
  }

  release(player: { id: string; name: string }): void {
    if (!confirm(`Release ${player.name} from this team?`)) return;
    this.api.releasePlayer(player.id).subscribe({
      next: () => { this.success = `${player.name} is now a free agent.`; this.loadTeams(); },
      error: () => this.error = "Player release was rejected by the Player service.",
    });
  }
}
