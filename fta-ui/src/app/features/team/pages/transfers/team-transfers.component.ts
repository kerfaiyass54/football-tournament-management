import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { TeamTransfer } from "../../models/team.models";
import { TeamDialogComponent } from "../../shared/team-dialog.component";
@Component({
  selector: "app-team-transfers",
  standalone: true,
  imports: [FormsModule, TeamDialogComponent],
  templateUrl: "./team-transfers.component.html",
  styleUrl: "./team-transfers.component.css",
})
export class TeamTransfersComponent {
  readonly Math = Math;
  transfers: TeamTransfer[] = [
    {
      id: "TR-104",
      playerName: "Ethan Clarke",
      direction: "Outgoing",
      club: "Westbridge United",
      fee: 4.2,
      status: "Negotiating",
      date: "2026-12-01",
    },
    {
      id: "TR-103",
      playerName: "Samuel Price",
      direction: "Incoming",
      club: "Northport FC",
      fee: 2.8,
      status: "Opened",
      date: "2026-11-28",
    },
    {
      id: "TR-102",
      playerName: "Oliver Reed",
      direction: "Outgoing",
      club: "Capital Athletic",
      fee: 3.5,
      status: "Completed",
      date: "2026-11-20",
    },
    {
      id: "TR-101",
      playerName: "Theo James",
      direction: "Incoming",
      club: "Lakeside Rovers",
      fee: 1.9,
      status: "Opened",
      date: "2026-11-18",
    },
    {
      id: "TR-100",
      playerName: "Mason Taylor",
      direction: "Outgoing",
      club: "Eastvale City",
      fee: 5.1,
      status: "Cancelled",
      date: "2026-11-10",
    },
    {
      id: "TR-099",
      playerName: "Ben Carter",
      direction: "Incoming",
      club: "Harbor Town",
      fee: 2.4,
      status: "Negotiating",
      date: "2026-11-04",
    },
  ];
  search = "";
  statusFilter = "All statuses";
  directionFilter = "All directions";
  page = 1;
  dialogOpen = false;
  editing = false;
  draft: Partial<TeamTransfer> = {};
  get filtered() {
    const q = this.search.toLowerCase();
    return this.transfers.filter(
      (t) =>
        (t.playerName.toLowerCase().includes(q) ||
          t.club.toLowerCase().includes(q)) &&
        (this.statusFilter === "All statuses" ||
          t.status === this.statusFilter) &&
        (this.directionFilter === "All directions" ||
          t.direction === this.directionFilter),
    );
  }
  get totalPages() {
    return Math.max(1, Math.ceil(this.filtered.length / 5));
  }
  get pageItems() {
    return this.filtered.slice((this.page - 1) * 5, this.page * 5);
  }
  get totalValue() {
    return this.transfers
      .filter((t) => t.status !== "Cancelled")
      .reduce((s, t) => s + t.fee, 0);
  }
  count(status: TeamTransfer["status"]) {
    return this.transfers.filter((t) => t.status === status).length;
  }
  initials(name: string) {
    return name
      .split(" ")
      .map((x) => x[0])
      .join("")
      .toUpperCase();
  }
  openCreate() {
    this.editing = false;
    this.draft = {
      direction: "Incoming",
      status: "Opened",
      fee: 0,
      date: "2026-12-05",
    };
    this.dialogOpen = true;
  }
  edit(t: TeamTransfer) {
    this.editing = true;
    this.draft = { ...t };
    this.dialogOpen = true;
  }
  save() {
    if (!this.draft.playerName?.trim()) return;
    const item = {
      ...this.draft,
      id: this.draft.id ?? "TR-" + Date.now().toString().slice(-4),
      fee: Number(this.draft.fee ?? 0),
    } as TeamTransfer;
    if (this.editing)
      this.transfers = this.transfers.map((t) => (t.id === item.id ? item : t));
    else this.transfers = [item, ...this.transfers];
    this.dialogOpen = false;
    this.page = 1;
  }
  advance(t: TeamTransfer) {
    const next: TeamTransfer["status"] =
      t.status === "Opened" ? "Negotiating" : "Completed";
    this.transfers = this.transfers.map((x) =>
      x.id === t.id ? { ...x, status: next } : x,
    );
  }
  cancel(t: TeamTransfer) {
    this.transfers = this.transfers.map((x) =>
      x.id === t.id ? { ...x, status: "Cancelled" } : x,
    );
  }
}
