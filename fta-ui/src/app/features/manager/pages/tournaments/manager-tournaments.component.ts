import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ManagerDialogComponent } from "../../shared/manager-dialog.component";
import { ManagerTournament } from "../../shared/manager.models";
@Component({
  selector: "app-manager-tournaments",
  standalone: true,
  imports: [FormsModule, ManagerDialogComponent],
  templateUrl: "./manager-tournaments.component.html",
  styleUrl: "./manager-tournaments.component.css",
})
export class ManagerTournamentsComponent {
  tournaments: ManagerTournament[] = [
    {
      id: "TRN-1",
      name: "Regional Premier Division",
      season: "2026 / 2027",
      stage: "League · Matchday 13",
      position: 3,
      points: 28,
      played: 12,
      status: "Active",
    },
    {
      id: "TRN-2",
      name: "National Cup",
      season: "2026 / 2027",
      stage: "Quarter-finals",
      position: 1,
      points: 9,
      played: 3,
      status: "Active",
    },
    {
      id: "TRN-3",
      name: "Southwest Super Cup",
      season: "2026 / 2027",
      stage: "Round of 16",
      position: 0,
      points: 0,
      played: 0,
      status: "Upcoming",
    },
    {
      id: "TRN-4",
      name: "Summer Invitational",
      season: "2026",
      stage: "Final standings",
      position: 2,
      points: 12,
      played: 5,
      status: "Completed",
    },
  ];
  search = "";
  statusFilter = "All statuses";
  selected: ManagerTournament | null = null;
  requestOpen = false;
  requestTournament: ManagerTournament | null = null;
  requested: string[] = [];
  get filtered() {
    return this.tournaments.filter(
      (t) =>
        (t.name + " " + t.stage)
          .toLowerCase()
          .includes(this.search.toLowerCase()) &&
        (this.statusFilter === "All statuses" ||
          t.status === this.statusFilter),
    );
  }
  get points() {
    return this.tournaments
      .filter((t) => t.status === "Active")
      .reduce((n, t) => n + t.points, 0);
  }
  get topPosition() {
    const active = this.tournaments.filter(
      (t) => t.status === "Active" && t.position > 0,
    );
    return active.length ? Math.min(...active.map((t) => t.position)) : 0;
  }
  count(s: string) {
    return this.tournaments.filter((t) => t.status === s).length;
  }
  standings = [
    {
      team: "Northside Athletic",
      played: 13,
      w: 9,
      d: 2,
      l: 2,
      gd: 18,
      pts: 29,
    },
    { team: "Riverside FC", played: 13, w: 9, d: 1, l: 3, gd: 14, pts: 28 },
    { team: "Stuttgart United", played: 12, w: 8, d: 4, l: 0, gd: 16, pts: 28 },
    { team: "Old Town FC", played: 13, w: 7, d: 2, l: 4, gd: 7, pts: 23 },
    { team: "East Borough", played: 13, w: 6, d: 2, l: 5, gd: 2, pts: 20 },
    { team: "Westfield", played: 13, w: 5, d: 3, l: 5, gd: -1, pts: 18 },
  ];
  select(t: ManagerTournament) {
    this.selected = t;
  }
  request(t: ManagerTournament) {
    if (this.requested.includes(t.id)) return;
    this.requestTournament = t;
    this.requestOpen = true;
  }
  sendRequest() {
    if (
      this.requestTournament &&
      !this.requested.includes(this.requestTournament.id)
    )
      this.requested = [...this.requested, this.requestTournament.id];
    this.requestOpen = false;
  }
}
