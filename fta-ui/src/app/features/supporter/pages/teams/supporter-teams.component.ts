import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { SupporterWorkspaceApi } from "../../core/supporter-workspace.api";

interface SupporterPlayerView {
  id: string;
  name: string;
  number: number | null;
  position: string;
  age: number | null;
  nationality: string;
  ability: number | null;
  situation: string;
}
interface SupporterTeamView {
  id: string;
  name: string;
  city: string;
  ranking: number | null;
  creationDate: string;
  establishYear: number | null;
  budget: number | null;
  status: string;
  players: SupporterPlayerView[];
  totalPlayers: number;
  injuredPlayers: number;
  availablePlayers: number;
}

@Component({
  selector: "app-supporter-teams",
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="supporter-heading">
      <div>
        <div class="supporter-eyebrow">SUPPORTER SPACE / 03</div>
        <h1>Teams & players<span>.</span></h1>
        <p class="supporter-subtitle">Explore teams and their current rosters from the Team service.</p>
      </div>
      <span class="supporter-pill">LIVE TEAM DIRECTORY</span>
    </section>

    @if (error) { <section class="supporter-card"><p class="supporter-muted mb-0" role="alert">{{ error }}</p></section> }
    <div class="supporter-directory-tools">
      <input class="form-control" placeholder="Search teams or cities…" [value]="query" (input)="query = $any($event.target).value" />
      <select class="form-select" [value]="statusFilter" (change)="statusFilter = $any($event.target).value">
        <option value="ALL">All statuses</option>
        <option value="ACTIVE">Active</option>
        <option value="INACTIVE">Inactive</option>
        <option value="SUSPENDED">Suspended</option>
      </select>
    </div>

    @if (loading) {
      <section class="supporter-card"><p class="supporter-muted mb-0">Loading teams…</p></section>
    } @else {
      <div class="supporter-team-layout">
        <section class="supporter-card">
          <div class="supporter-card-head"><div><h3>Team directory</h3><p>{{ filteredTeams.length }} teams</p></div></div>
          @for (team of filteredTeams; track team.id) {
            <button class="supporter-team-choice" [class.selected]="selected?.id === team.id" (click)="select(team)">
              <span class="supporter-team-crest">{{ initials(team.name) }}</span>
              <span class="text-start flex-grow-1">
                <b>{{ team.name }}</b>
                <small class="d-block supporter-muted">{{ team.city }} · {{ label(team.status) }}</small>
              </span>
              <span class="supporter-team-rank">{{ team.ranking == null ? "—" : "#" + team.ranking }}</span>
            </button>
          } @empty {
            <p class="supporter-muted">No teams match the current filters.</p>
          }
        </section>

        <section class="supporter-card">
          @if (selected) {
            <div class="supporter-club-hero">
              <div class="supporter-team-crest large">{{ initials(selected.name) }}</div>
              <div>
                <div class="supporter-eyebrow">{{ label(selected.status) }}</div>
                <h2>{{ selected.name }}</h2>
                <p class="supporter-muted mb-0">{{ selected.city }} · {{ selected.establishYear ?? "Year not provided" }}</p>
              </div>
            </div>
            <div class="supporter-club-stats">
              <span><small>RANKING</small><b>{{ selected.ranking ?? "—" }}</b></span>
              <span><small>SQUAD SIZE</small><b>{{ selected.totalPlayers }}</b></span>
              <span><small>AVAILABLE</small><b>{{ selected.availablePlayers }}</b></span>
            </div>
            <div class="supporter-card-head mt-4">
              <div><h3>Current roster</h3><p>{{ selected.injuredPlayers }} unavailable / injured players recorded</p></div>
              <input class="form-control" style="max-width:180px" placeholder="Find player…" [value]="playerQuery" (input)="playerQuery = $any($event.target).value" />
            </div>
            @if (rosterLoading) { <p class="supporter-muted">Loading team roster…</p> }
            <div class="table-responsive">
              <table class="table supporter-table">
                <thead><tr><th>PLAYER</th><th>POSITION</th><th>AGE</th><th>ABILITY</th><th>SITUATION</th></tr></thead>
                <tbody>
                  @for (player of filteredPlayers; track player.id) {
                    <tr>
                      <td><b><span class="supporter-shirt">{{ player.number ?? "—" }}</span>{{ player.name }}</b><small class="d-block supporter-muted">{{ player.nationality }}</small></td>
                      <td>{{ label(player.position) }}</td>
                      <td>{{ player.age ?? "—" }}</td>
                      <td>{{ player.ability ?? "—" }}</td>
                      <td><span class="supporter-pill">{{ label(player.situation) }}</span></td>
                    </tr>
                  } @empty {
                    <tr><td colspan="5"><p class="supporter-muted mb-0">No player records are available for this team.</p></td></tr>
                  }
                </tbody>
              </table>
            </div>
          } @else {
            <p class="supporter-muted mb-0">Select a team to view its roster.</p>
          }
        </section>
      </div>
    }
  `,
  styleUrl: "./supporter-teams.component.css",
  styles: [
    ".supporter-directory-tools{display:flex;gap:12px;margin:20px 0}.supporter-directory-tools .form-control{max-width:420px}.supporter-directory-tools .form-select{max-width:220px}.supporter-team-layout{display:grid;grid-template-columns:minmax(250px,.75fr) minmax(0,1.6fr);gap:18px}.supporter-team-choice{display:flex;align-items:center;gap:12px;width:100%;padding:12px 9px;border:0;border-bottom:1px solid #293641;background:transparent;color:#eaf0f3;text-align:left;border-radius:8px}.supporter-team-choice.selected{background:#1c2a2d;box-shadow:inset 2px 0 #c9f36a}.supporter-team-crest{width:42px;height:42px;flex-shrink:0;border-radius:13px;background:#293b30;color:#c9f36a;display:grid;place-items:center;font-weight:900;font-size:12px}.supporter-team-crest.large{width:60px;height:60px;font-size:17px}.supporter-team-rank{color:#c9f36a;font-weight:800}.supporter-club-hero{display:flex;align-items:center;gap:15px}.supporter-club-hero h2{font-size:23px;font-weight:900;margin:4px 0}.supporter-club-stats{display:grid;grid-template-columns:repeat(3,1fr);margin:20px 0;padding:14px 0;border-top:1px solid #293641;border-bottom:1px solid #293641}.supporter-club-stats small{display:block;color:#81909b;font-size:9px}.supporter-club-stats b{font-size:18px}.supporter-table{color:#eaf0f3;font-size:12px}.supporter-table th{font-size:9px;color:#82909b;letter-spacing:.1em}.supporter-shirt{display:inline-grid;place-items:center;width:25px;height:25px;border-radius:7px;background:#293b30;color:#c9f36a;margin-right:8px}@media(max-width:950px){.supporter-team-layout{grid-template-columns:1fr}}@media(max-width:600px){.supporter-directory-tools{flex-direction:column}.supporter-directory-tools .form-control,.supporter-directory-tools .form-select{max-width:none}}",
  ],
})
export class SupporterTeamsComponent implements OnInit {
  private readonly api = inject(SupporterWorkspaceApi);
  query = "";
  statusFilter = "ALL";
  playerQuery = "";
  teams: SupporterTeamView[] = [];
  selected: SupporterTeamView | null = null;
  loading = false;
  rosterLoading = false;
  error = "";

  ngOnInit(): void { this.loadTeams(); }

  get filteredTeams(): SupporterTeamView[] {
    const term = this.query.trim().toLowerCase();
    return this.teams.filter((team) =>
      (!term || `${team.name} ${team.city}`.toLowerCase().includes(term)) &&
      (this.statusFilter === "ALL" || team.status === this.statusFilter),
    );
  }

  get filteredPlayers(): SupporterPlayerView[] {
    const term = this.playerQuery.trim().toLowerCase();
    return (this.selected?.players ?? []).filter((player) =>
      !term || `${player.name} ${player.position} ${player.nationality}`.toLowerCase().includes(term),
    );
  }

  private loadTeams(): void {
    this.loading = true;
    this.error = "";
    this.api.teams(0, 100).subscribe({
      next: (response: any) => {
        const rows = Array.isArray(response) ? response : (response?.content ?? []);
        this.teams = rows.map((row: any) => ({
          id: String(row.id),
          name: row.name ?? "Unnamed team",
          city: row.city ?? "City not provided",
          ranking: row.ranking ?? null,
          creationDate: row.creationDate ?? "",
          establishYear: row.establishYear ?? null,
          budget: row.budget == null ? null : Number(row.budget),
          status: String(row.status ?? "UNKNOWN"),
          players: [],
          totalPlayers: 0,
          injuredPlayers: 0,
          availablePlayers: 0,
        }));
        this.selected = this.teams[0] ?? null;
        this.loading = false;
        if (this.selected) this.loadRoster(this.selected.id);
      },
      error: () => { this.loading = false; this.error = "The Team service could not provide the team directory."; },
    });
  }

  select(team: SupporterTeamView): void {
    this.selected = team;
    this.playerQuery = "";
    this.loadRoster(team.id);
  }

  private loadRoster(teamId: string): void {
    this.rosterLoading = true;
    this.api.teamRoster(teamId).subscribe({
      next: (response: any) => {
        const players = (response?.players ?? []).map((player: any) => ({
          id: String(player.id ?? player.playerId ?? ""),
          name: player.name ?? "Unnamed player",
          number: player.number ?? null,
          position: String(player.position ?? "UNKNOWN"),
          age: player.age ?? null,
          nationality: player.nationality ?? "Not provided",
          ability: player.ability ?? null,
          situation: String(player.situation ?? "UNKNOWN"),
        }));
        if (this.selected?.id === teamId) {
          this.selected = {
            ...this.selected,
            players,
            totalPlayers: response?.totalPlayers ?? players.length,
            injuredPlayers: response?.injuredPlayers ?? 0,
            availablePlayers: response?.availablePlayers ?? players.length,
          };
          this.teams = this.teams.map((team) => team.id === teamId ? this.selected! : team);
        }
        this.rosterLoading = false;
      },
      error: () => { this.rosterLoading = false; this.error = "The selected team roster could not be loaded."; },
    });
  }

  initials(name: string): string {
    return name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "TM";
  }

  label(value: string): string {
    return value.split("_").map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()).join(" ");
  }
}
