import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { OrganizerDialogComponent } from "../../shared/organizer-dialog.component";
import {
  OrganizerTournament,
  CompetitionStatus,
} from "../../models/organizer.models";
@Component({
  selector: "app-organizer-tournaments",
  standalone: true,
  imports: [FormsModule, OrganizerDialogComponent],
  templateUrl: "./organizer-tournaments.component.html",
  styleUrl: "./organizer-tournaments.component.css",
})
export class OrganizerTournamentsComponent {
  readonly Math = Math;
  items: OrganizerTournament[] = [
    {
      id: "TRN-026",
      name: "Continental Premier League",
      season: "2026/27",
      format: "League",
      startDate: "2026-08-15",
      endDate: "2027-05-22",
      teams: 20,
      status: "Ongoing",
    },
    {
      id: "TRN-027",
      name: "North District Cup",
      season: "2026/27",
      format: "Knockout",
      startDate: "2026-12-10",
      endDate: "2027-03-18",
      teams: 32,
      status: "Upcoming",
    },
    {
      id: "TRN-024",
      name: "Youth Development Series",
      season: "2026/27",
      format: "Group stage + knockout",
      startDate: "2026-09-01",
      endDate: "2027-02-10",
      teams: 16,
      status: "Ongoing",
    },
    {
      id: "TRN-021",
      name: "Summer Invitational",
      season: "2025/26",
      format: "Round robin",
      startDate: "2026-05-02",
      endDate: "2026-06-20",
      teams: 8,
      status: "Completed",
    },
    {
      id: "TRN-020",
      name: "Regional Shield",
      season: "2025/26",
      format: "Knockout",
      startDate: "2026-02-11",
      endDate: "2026-04-30",
      teams: 24,
      status: "Completed",
    },
  ];
  search = "";
  statusFilter = "All";
  seasonFilter = "All";
  page = 1;
  pageSize = 5;
  dialogOpen = false;
  editing = false;
  draft: OrganizerTournament = this.empty();
  get filtered() {
    return this.items.filter(
      (t) =>
        (t.name.toLowerCase().includes(this.search.toLowerCase()) ||
          t.id.toLowerCase().includes(this.search.toLowerCase())) &&
        (this.statusFilter === "All" || t.status === this.statusFilter) &&
        (this.seasonFilter === "All" || t.season === this.seasonFilter),
    );
  }
  get pageItems() {
    return this.filtered.slice(
      (this.page - 1) * this.pageSize,
      this.page * this.pageSize,
    );
  }
  get totalPages() {
    return Math.max(1, Math.ceil(this.filtered.length / this.pageSize));
  }
  get seasons() {
    return [...new Set(this.items.map((t) => t.season))];
  }
  get totalTeams() {
    return this.items.reduce((n, t) => n + t.teams, 0);
  }
  count(s: CompetitionStatus) {
    return this.items.filter((t) => t.status === s).length;
  }
  empty(): OrganizerTournament {
    return {
      id: "",
      name: "",
      season: "2026/27",
      format: "League",
      startDate: "2027-01-01",
      endDate: "2027-05-31",
      teams: 16,
      status: "Upcoming",
    };
  }
  create() {
    this.editing = false;
    this.draft = this.empty();
    this.dialogOpen = true;
  }
  edit(t: OrganizerTournament) {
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
        { ...this.draft, id: "TRN-" + String(Date.now()).slice(-5) },
        ...this.items,
      ];
    this.dialogOpen = false;
    this.page = 1;
  }
  remove(id: string) {
    this.items = this.items.filter((t) => t.id !== id);
    this.page = Math.min(this.page, this.totalPages);
  }
  reset() {
    this.search = "";
    this.statusFilter = "All";
    this.seasonFilter = "All";
    this.page = 1;
  }
}
