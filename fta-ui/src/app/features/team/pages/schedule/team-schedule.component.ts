import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { TeamFixture } from "../../models/team.models";
import { TeamDialogComponent } from "../../shared/team-dialog.component";
@Component({
  selector: "app-team-schedule",
  standalone: true,
  imports: [FormsModule, TeamDialogComponent],
  templateUrl: "./team-schedule.component.html",
  styleUrl: "./team-schedule.component.css",
})
export class TeamScheduleComponent {
  fixtures: TeamFixture[] = [
    {
      id: "f1",
      opponent: "Riverside FC",
      competition: "National Premier League",
      date: "2026-12-12",
      time: "18:30",
      venue: "Riverside Arena",
      home: false,
      status: "Upcoming",
    },
    {
      id: "f2",
      opponent: "Northport FC",
      competition: "National Premier League",
      date: "2026-12-19",
      time: "15:00",
      venue: "Club Stadium",
      home: true,
      status: "Upcoming",
    },
    {
      id: "f3",
      opponent: "Capital Athletic",
      competition: "National Cup",
      date: "2026-12-23",
      time: "20:00",
      venue: "Club Stadium",
      home: true,
      status: "Upcoming",
    },
    {
      id: "f4",
      opponent: "Westbridge United",
      competition: "National Premier League",
      date: "2026-11-29",
      time: "16:00",
      venue: "Club Stadium",
      home: true,
      status: "Completed",
    },
    {
      id: "f5",
      opponent: "Harbor Town",
      competition: "National Premier League",
      date: "2026-12-27",
      time: "14:00",
      venue: "Harbor Park",
      home: false,
      status: "Postponed",
    },
  ];
  search = "";
  statusFilter = "All statuses";
  venueFilter = "All venues";
  selectedDate = "";
  dialogOpen = false;
  editing = false;
  monthOffset = 0;
  draft: Partial<TeamFixture> = {};
  get filtered() {
    const q = this.search.toLowerCase();
    return this.fixtures.filter(
      (f) =>
        (f.opponent.toLowerCase().includes(q) ||
          f.competition.toLowerCase().includes(q)) &&
        (this.statusFilter === "All statuses" ||
          f.status === this.statusFilter) &&
        (this.venueFilter === "All venues" ||
          (this.venueFilter === "Home" ? f.home : !f.home)) &&
        (!this.selectedDate || f.date === this.selectedDate),
    );
  }
  get calendarDays() {
    const base = new Date(2026, 11 + this.monthOffset, 1);
    const start = new Date(base);
    start.setDate(1);
    return Array.from({ length: 14 }, (_, i) => {
      const d = new Date(start);
      d.setDate(i + 1);
      return {
        date: this.iso(d),
        day: d.getDate(),
        weekday: d.toLocaleDateString("en", { weekday: "short" }).toUpperCase(),
      };
    });
  }
  get homeCount() {
    return this.fixtures.filter((f) => f.home).length;
  }
  count(status: TeamFixture["status"]) {
    return this.fixtures.filter((f) => f.status === status).length;
  }
  iso(d: Date) {
    return (
      d.getFullYear() +
      "-" +
      String(d.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(d.getDate()).padStart(2, "0")
    );
  }
  hasFixture(date: string) {
    return this.fixtures.some((f) => f.date === date);
  }
  shortDate(date: string) {
    return new Date(date + "T12:00:00").toLocaleDateString("en", {
      day: "2-digit",
      month: "short",
    });
  }
  openCreate() {
    this.editing = false;
    this.draft = {
      date: "2026-12-12",
      time: "18:30",
      home: true,
      status: "Upcoming",
      competition: "National Premier League",
    };
    this.dialogOpen = true;
  }
  edit(f: TeamFixture) {
    this.editing = true;
    this.draft = { ...f };
    this.dialogOpen = true;
  }
  save() {
    if (!this.draft.opponent?.trim()) return;
    const item = {
      ...this.draft,
      id: this.draft.id ?? "f" + Date.now(),
    } as TeamFixture;
    if (this.editing)
      this.fixtures = this.fixtures.map((f) => (f.id === item.id ? item : f));
    else this.fixtures = [item, ...this.fixtures];
    this.dialogOpen = false;
  }
  remove(id: string) {
    this.fixtures = this.fixtures.filter((f) => f.id !== id);
  }
}
