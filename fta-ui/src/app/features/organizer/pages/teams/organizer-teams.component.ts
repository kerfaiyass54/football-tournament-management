import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { OrganizerDialogComponent } from "../../shared/organizer-dialog.component";
import { OrganizerTeam } from "../../models/organizer.models";
@Component({
  selector: "app-organizer-teams",
  standalone: true,
  imports: [FormsModule, OrganizerDialogComponent],
  templateUrl: "./organizer-teams.component.html",
  styleUrl: "./organizer-teams.component.css",
})
export class OrganizerTeamsComponent {
  items: OrganizerTeam[] = [
    {
      id: "TEM-001",
      name: "Stuttgart United",
      shortName: "STU",
      city: "Stuttgart",
      coach: "Oliver Baumann",
      players: 25,
      played: 12,
      points: 28,
      status: "Registered",
    },
    {
      id: "TEM-002",
      name: "Riverside FC",
      shortName: "RIV",
      city: "Esslingen",
      coach: "Marco Klein",
      players: 23,
      played: 12,
      points: 26,
      status: "Registered",
    },
    {
      id: "TEM-003",
      name: "Northside Athletic",
      shortName: "NSA",
      city: "Ludwigsburg",
      coach: "Daniel Hart",
      players: 24,
      played: 11,
      points: 24,
      status: "Registered",
    },
    {
      id: "TEM-004",
      name: "East Borough",
      shortName: "EAS",
      city: "Göppingen",
      coach: "Sofia Weber",
      players: 22,
      played: 11,
      points: 19,
      status: "Pending",
    },
    {
      id: "TEM-005",
      name: "Old Town FC",
      shortName: "OTF",
      city: "Tübingen",
      coach: "Jonas Richter",
      players: 26,
      played: 12,
      points: 17,
      status: "Registered",
    },
    {
      id: "TEM-006",
      name: "Westfield",
      shortName: "WES",
      city: "Böblingen",
      coach: "Mia Schneider",
      players: 21,
      played: 10,
      points: 14,
      status: "Pending",
    },
  ];
  search = "";
  statusFilter = "All";
  dialogOpen = false;
  editing = false;
  draft = this.empty();
  get filtered() {
    return this.items.filter(
      (t) =>
        (t.name + " " + t.city + " " + t.coach)
          .toLowerCase()
          .includes(this.search.toLowerCase()) &&
        (this.statusFilter === "All" || t.status === this.statusFilter),
    );
  }
  get totalPlayers() {
    return this.items
      .filter((t) => t.status === "Registered")
      .reduce((n, t) => n + t.players, 0);
  }
  count(s: string) {
    return this.items.filter((t) => t.status === s).length;
  }
  empty(): OrganizerTeam {
    return {
      id: "",
      name: "",
      shortName: "",
      city: "",
      coach: "",
      players: 22,
      played: 0,
      points: 0,
      status: "Pending",
    };
  }
  create() {
    this.editing = false;
    this.draft = this.empty();
    this.dialogOpen = true;
  }
  edit(t: OrganizerTeam) {
    this.editing = true;
    this.draft = { ...t };
    this.dialogOpen = true;
  }
  save() {
    if (!this.draft.name.trim()) return;
    if (this.editing)
      this.items = this.items.map((t) =>
        t.id === this.draft.id ? { ...this.draft } : t,
      );
    else
      this.items = [
        { ...this.draft, id: "TEM-" + String(Date.now()).slice(-4) },
        ...this.items,
      ];
    this.dialogOpen = false;
  }
  toggle(t: OrganizerTeam) {
    this.items = this.items.map((x) =>
      x.id === t.id
        ? { ...x, status: x.status === "Registered" ? "Pending" : "Registered" }
        : x,
    );
  }
}
