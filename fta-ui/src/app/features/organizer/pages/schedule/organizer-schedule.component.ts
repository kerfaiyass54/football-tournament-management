import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { OrganizerDialogComponent } from "../../shared/organizer-dialog.component";
import { OrganizerMatch } from "../../models/organizer.models";
@Component({
  selector: "app-organizer-schedule",
  standalone: true,
  imports: [FormsModule, OrganizerDialogComponent],
  templateUrl: "./organizer-schedule.component.html",
  styleUrl: "./organizer-schedule.component.css",
})
export class OrganizerScheduleComponent {
  items: OrganizerMatch[] = [
    {
      id: "MAT-081",
      homeTeam: "Stuttgart United",
      awayTeam: "Riverside FC",
      tournament: "Continental Premier League",
      date: "2026-12-12",
      time: "18:30",
      venue: "Central Arena",
      referee: "Daniel Weber",
      status: "Scheduled",
    },
    {
      id: "MAT-082",
      homeTeam: "Northside Athletic",
      awayTeam: "Old Town FC",
      tournament: "Continental Premier League",
      date: "2026-12-13",
      time: "15:00",
      venue: "North Park",
      referee: "Sofia Laurent",
      status: "Scheduled",
    },
    {
      id: "MAT-076",
      homeTeam: "Riverside FC",
      awayTeam: "East Borough",
      tournament: "Continental Premier League",
      date: "2026-12-06",
      time: "17:00",
      venue: "Riverside Ground",
      referee: "Elena Rossi",
      status: "Completed",
      homeScore: 2,
      awayScore: 1,
    },
    {
      id: "MAT-077",
      homeTeam: "Westfield",
      awayTeam: "Stuttgart United",
      tournament: "North District Cup",
      date: "2026-12-08",
      time: "19:00",
      venue: "Westfield Park",
      referee: "Marco Fischer",
      status: "Postponed",
    },
  ];
  search = "";
  statusFilter = "All";
  tournamentFilter = "All tournaments";
  selectedDate = "";
  dialogOpen = false;
  editing = false;
  draft = this.empty();
  get tournaments() {
    return [...new Set(this.items.map((m) => m.tournament))];
  }
  get filtered() {
    return this.items
      .filter(
        (m) =>
          (!this.selectedDate || m.date === this.selectedDate) &&
          (m.homeTeam + " " + m.awayTeam + " " + m.venue + " " + m.tournament)
            .toLowerCase()
            .includes(this.search.toLowerCase()) &&
          (this.statusFilter === "All" || m.status === this.statusFilter) &&
          (this.tournamentFilter === "All tournaments" ||
            m.tournament === this.tournamentFilter),
      )
      .sort((a, b) => a.date.localeCompare(b.date));
  }
  count(s: string) {
    return this.items.filter((m) => m.status === s).length;
  }
  dateLabel(d: string) {
    return new Date(d + "T12:00:00").toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
    });
  }
  empty(): OrganizerMatch {
    return {
      id: "",
      homeTeam: "",
      awayTeam: "",
      tournament: "Continental Premier League",
      date: "2026-12-20",
      time: "18:00",
      venue: "",
      referee: "Unassigned",
      status: "Scheduled",
    };
  }
  create() {
    this.editing = false;
    this.draft = this.empty();
    this.dialogOpen = true;
  }
  edit(m: OrganizerMatch) {
    this.editing = true;
    this.draft = { ...m };
    this.dialogOpen = true;
  }
  save() {
    if (!this.draft.homeTeam.trim() || !this.draft.awayTeam.trim()) return;
    if (this.editing)
      this.items = this.items.map((m) =>
        m.id === this.draft.id ? { ...this.draft } : m,
      );
    else
      this.items = [
        { ...this.draft, id: "MAT-" + String(Date.now()).slice(-4) },
        ...this.items,
      ];
    this.dialogOpen = false;
  }
  clear() {
    this.selectedDate = "";
    this.search = "";
    this.statusFilter = "All";
    this.tournamentFilter = "All tournaments";
  }
}
