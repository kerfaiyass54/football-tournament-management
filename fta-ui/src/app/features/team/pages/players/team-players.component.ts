import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { TeamPlayer } from "../../models/team.models";
import { TeamDialogComponent } from "../../shared/team-dialog.component";

@Component({
  selector: "app-team-players",
  standalone: true,
  imports: [FormsModule, TeamDialogComponent],
  templateUrl: "./team-players.component.html",
  styleUrl: "./team-players.component.css",
})
export class TeamPlayersComponent {
  players: TeamPlayer[] = [
    {
      id: "p1",
      name: "Alex Morgan",
      number: 9,
      position: "Forward",
      age: 25,
      nationality: "England",
      appearances: 21,
      goals: 14,
      assists: 5,
      status: "Available",
    },
    {
      id: "p2",
      name: "Jordan Mitchell",
      number: 8,
      position: "Midfielder",
      age: 27,
      nationality: "Scotland",
      appearances: 23,
      goals: 6,
      assists: 9,
      status: "Available",
    },
    {
      id: "p3",
      name: "Daniel Lewis",
      number: 4,
      position: "Defender",
      age: 29,
      nationality: "Wales",
      appearances: 19,
      goals: 2,
      assists: 1,
      status: "Available",
    },
    {
      id: "p4",
      name: "Lucas Bennett",
      number: 1,
      position: "Goalkeeper",
      age: 26,
      nationality: "England",
      appearances: 22,
      goals: 0,
      assists: 0,
      status: "Available",
    },
    {
      id: "p5",
      name: "Ethan Clarke",
      number: 11,
      position: "Forward",
      age: 23,
      nationality: "Ireland",
      appearances: 17,
      goals: 8,
      assists: 4,
      status: "Injured",
    },
    {
      id: "p6",
      name: "Noah Williams",
      number: 6,
      position: "Midfielder",
      age: 24,
      nationality: "England",
      appearances: 20,
      goals: 3,
      assists: 7,
      status: "Available",
    },
    {
      id: "p7",
      name: "Oliver Reed",
      number: 5,
      position: "Defender",
      age: 30,
      nationality: "France",
      appearances: 18,
      goals: 1,
      assists: 2,
      status: "Suspended",
    },
    {
      id: "p8",
      name: "Mason Taylor",
      number: 7,
      position: "Forward",
      age: 22,
      nationality: "England",
      appearances: 15,
      goals: 7,
      assists: 3,
      status: "Available",
    },
    {
      id: "p9",
      name: "Leo Foster",
      number: 2,
      position: "Defender",
      age: 28,
      nationality: "Portugal",
      appearances: 16,
      goals: 0,
      assists: 2,
      status: "Available",
    },
    {
      id: "p10",
      name: "Ryan Cooper",
      number: 10,
      position: "Midfielder",
      age: 26,
      nationality: "England",
      appearances: 21,
      goals: 5,
      assists: 8,
      status: "Available",
    },
    {
      id: "p11",
      name: "Adam Brooks",
      number: 13,
      position: "Goalkeeper",
      age: 21,
      nationality: "England",
      appearances: 2,
      goals: 0,
      assists: 0,
      status: "Available",
    },
    {
      id: "p12",
      name: "Finn Murphy",
      number: 3,
      position: "Defender",
      age: 24,
      nationality: "Ireland",
      appearances: 12,
      goals: 1,
      assists: 1,
      status: "Injured",
    },
  ];
  search = "";
  positionFilter = "All";
  statusFilter = "All";
  page = 1;
  pageSize = 8;
  dialogOpen = false;
  editing = false;
  draft: Partial<TeamPlayer> = {};
  get filteredPlayers() {
    const q = this.search.toLowerCase();
    return this.players.filter(
      (p) =>
        (p.name.toLowerCase().includes(q) ||
          p.nationality.toLowerCase().includes(q)) &&
        (this.positionFilter === "All" || p.position === this.positionFilter) &&
        (this.statusFilter === "All" || p.status === this.statusFilter),
    );
  }
  get totalPages() {
    return Math.max(1, Math.ceil(this.filteredPlayers.length / this.pageSize));
  }
  get pagePlayers() {
    return this.filteredPlayers.slice(
      (this.page - 1) * this.pageSize,
      this.page * this.pageSize,
    );
  }
  get pages() {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }
  get availableCount() {
    return this.players.filter((p) => p.status === "Available").length;
  }
  get injuredCount() {
    return this.players.filter((p) => p.status === "Injured").length;
  }
  get goalCount() {
    return this.players.reduce((sum, p) => sum + p.goals, 0);
  }
  initials(name: string) {
    return name
      .split(" ")
      .map((v) => v[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }
  changePage(page: number) {
    this.page = Math.min(this.totalPages, Math.max(1, page));
  }
  createPlayer() {
    this.editing = false;
    this.draft = {
      position: "Midfielder",
      status: "Available",
      age: 22,
      number: 20,
      nationality: "",
    };
    this.dialogOpen = true;
  }
  editPlayer(player: TeamPlayer) {
    this.editing = true;
    this.draft = { ...player };
    this.dialogOpen = true;
  }
  savePlayer() {
    if (!this.draft.name?.trim()) return;
    const item = {
      ...this.draft,
      id: this.draft.id ?? "p" + Date.now(),
      appearances: this.draft.appearances ?? 0,
      goals: this.draft.goals ?? 0,
      assists: this.draft.assists ?? 0,
    } as TeamPlayer;
    if (this.editing)
      this.players = this.players.map((p) => (p.id === item.id ? item : p));
    else this.players = [item, ...this.players];
    this.dialogOpen = false;
    this.page = 1;
  }
  removePlayer(id: string) {
    this.players = this.players.filter((p) => p.id !== id);
    this.changePage(this.page);
  }
}
