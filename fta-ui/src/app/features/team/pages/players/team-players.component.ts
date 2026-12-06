import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { RevealDirective } from "../../shared/reveal.directive";
import { TeamRosterService } from "../../core/team-roster.service";
import {
  PlayerRosterItem,
  TeamRosterResponse,
  TeamOption,
} from "../../core/team-roster.models";

@Component({
  selector: "app-team-players",
  standalone: true,
  imports: [CommonModule, FormsModule, RevealDirective],
  templateUrl: "./team-players.component.html",
  styleUrl: "./team-players.component.css",
})
export class TeamPlayersComponent implements OnInit {
  private readonly rosterService = inject(TeamRosterService);
  private readonly route = inject(ActivatedRoute);

  teams: TeamOption[] = [];
  selectedTeamId = "";
  roster: TeamRosterResponse | null = null;
  loading = true;
  loadingRoster = false;
  error = "";
  search = "";
  positionFilter = "ALL";
  availabilityFilter = "ALL";
  page = 1;
  readonly pageSize = 10;

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => this.loadTeams(params.get("id")));
  }

  private loadTeams(routeTeamId: string | null): void {
    this.loading = true;
    this.error = "";
    this.rosterService.getTeams().subscribe({
      next: (response) => {
        this.teams = response.content ?? [];
        this.loading = false;
        const requested =
          routeTeamId && this.teams.some((team) => team.id === routeTeamId)
            ? routeTeamId
            : (this.teams[0]?.id ?? "");
        if (requested) this.selectTeam(requested);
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
    this.page = 1;
    this.loadingRoster = true;
    this.error = "";
    this.rosterService.getRoster(teamId).subscribe({
      next: (roster) => {
        this.roster = roster;
        this.loadingRoster = false;
      },
      error: () => {
        this.loadingRoster = false;
        this.error = "Unable to load this squad.";
      },
    });
  }

  get filteredPlayers(): PlayerRosterItem[] {
    const query = this.search.trim().toLowerCase();
    return (this.roster?.players ?? []).filter((player) => {
      const isInjured =
        (this.roster?.injuriesByPlayer[player.id]?.length ?? 0) > 0;
      const matchesSearch =
        !query ||
        player.name.toLowerCase().includes(query) ||
        player.nationality.toLowerCase().includes(query) ||
        player.id.toLowerCase().includes(query);
      const matchesPosition =
        this.positionFilter === "ALL" ||
        player.position === this.positionFilter;
      const matchesAvailability =
        this.availabilityFilter === "ALL" ||
        (this.availabilityFilter === "INJURED" && isInjured) ||
        (this.availabilityFilter === "AVAILABLE" && !isInjured);
      return matchesSearch && matchesPosition && matchesAvailability;
    });
  }

  get pagePlayers(): PlayerRosterItem[] {
    const start = (this.page - 1) * this.pageSize;
    return this.filteredPlayers.slice(start, start + this.pageSize);
  }

  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filteredPlayers.length / this.pageSize));
  }

  get averageAbility(): number {
    const players = this.roster?.players ?? [];
    return players.length
      ? Math.round(
          players.reduce((sum, player) => sum + (player.ability ?? 0), 0) /
            players.length,
        )
      : 0;
  }

  get playingCount(): number {
    return (this.roster?.players ?? []).filter(
      (player) => player.status === "PLAYING",
    ).length;
  }

  changePage(next: number): void {
    this.page = Math.max(1, Math.min(this.totalPages, next));
  }

  availability(player: PlayerRosterItem): string {
    if ((this.roster?.injuriesByPlayer[player.id]?.length ?? 0) > 0) return "INJURED";
    if (player.situation === "BENCH") return "BENCHED";
    if (player.situation === "LINEUP") return "STARTING LINEUP";
    if (player.situation === "YOUTH") return "YOUTH";
    if (player.situation === "RETIRED") return "RETIRED";
    if (player.situation === "FREE") return "FREE AGENT";
    if (player.status && player.status !== "PLAYING") return player.status;
    return player.situation || player.status || "UNKNOWN";
  }

  positionLabel(position: string): string {
    const labels: Record<string, string> = {
      GK: "Goalkeeper",
      RB: "Right back",
      LB: "Left back",
      CB: "Centre back",
      SW: "Sweeper",
      CM: "Central midfield",
      CDM: "Defensive midfield",
      CAM: "Attacking midfield",
      LMF: "Left midfield",
      RMF: "Right midfield",
      ST: "Striker",
      CF: "Centre forward",
      SS: "Second striker",
      LWF: "Left wing",
      RWF: "Right wing",
    };
    return labels[position] ?? position;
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

  injurySummary(player: PlayerRosterItem): string {
    const injuries = this.roster?.injuriesByPlayer[player.id] ?? [];
    if (!injuries.length) return "No active injury report";
    const latest = [...injuries].sort((a, b) =>
      (b.dateOfInjury ?? "").localeCompare(a.dateOfInjury ?? ""),
    )[0];
    return `${latest.injuryType} · ${latest.duration} days`;
  }
}
