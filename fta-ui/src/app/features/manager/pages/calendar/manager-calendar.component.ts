import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ManagerDialogComponent } from "../../shared/manager-dialog.component";
import { ManagerFixture } from "../../shared/manager.models";
@Component({
  selector: "app-manager-calendar",
  standalone: true,
  imports: [FormsModule, ManagerDialogComponent],
  templateUrl: "./manager-calendar.component.html",
  styleUrl: "./manager-calendar.component.css",
})
export class ManagerCalendarComponent {
  fixtures: ManagerFixture[] = [
    {
      id: "FIX-1",
      opponent: "Riverside FC",
      competition: "Premier Division",
      date: "2026-12-12",
      time: "18:30",
      venue: "Central Arena",
      home: true,
      status: "Upcoming",
    },
    {
      id: "FIX-2",
      opponent: "Northside Athletic",
      competition: "Premier Division",
      date: "2026-12-18",
      time: "20:00",
      venue: "North Park",
      home: false,
      status: "Upcoming",
    },
    {
      id: "FIX-3",
      opponent: "East Borough",
      competition: "National Cup",
      date: "2026-12-06",
      time: "17:00",
      venue: "Neckar Arena",
      home: true,
      status: "Completed",
    },
    {
      id: "FIX-4",
      opponent: "Old Town FC",
      competition: "Premier Division",
      date: "2026-12-23",
      time: "15:30",
      venue: "Old Town Ground",
      home: false,
      status: "Upcoming",
    },
    {
      id: "FIX-5",
      opponent: "Westfield",
      competition: "Premier Division",
      date: "2026-12-28",
      time: "19:00",
      venue: "Neckar Arena",
      home: true,
      status: "Postponed",
    },
  ];
  weekDays = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
  today = "2026-12-05";
  selectedMonth = "2026-12";
  selectedDate = "";
  search = "";
  statusFilter = "All statuses";
  dialogOpen = false;
  editing = false;
  draft = this.empty();
  get monthLabel() {
    return new Date(this.selectedMonth + "-01T12:00:00").toLocaleDateString(
      "en-GB",
      { month: "long", year: "numeric" },
    );
  }
  get days() {
    const [y, m] = this.selectedMonth.split("-").map(Number);
    const first = new Date(y, m - 1, 1);
    const offset = (first.getDay() + 6) % 7;
    const count = new Date(y, m, 0).getDate();
    const total = Math.ceil((offset + count) / 7) * 7;
    return Array.from({ length: total }, (_, i) => {
      const d = new Date(y, m - 1, 1 - offset + i);
      return {
        key: d.toISOString().slice(0, 10),
        day: d.getDate(),
        currentMonth: d.getMonth() === m - 1,
      };
    });
  }
  get selectedEvents() {
    return this.fixtures
      .filter((f) =>
        this.selectedDate
          ? f.date === this.selectedDate
          : f.status === "Upcoming",
      )
      .sort((a, b) => a.date.localeCompare(b.date));
  }
  get filtered() {
    return this.fixtures
      .filter(
        (f) =>
          (f.opponent + " " + f.competition + " " + f.venue)
            .toLowerCase()
            .includes(this.search.toLowerCase()) &&
          (this.statusFilter === "All statuses" ||
            f.status === this.statusFilter),
      )
      .sort((a, b) => a.date.localeCompare(b.date));
  }
  get nextMatch(): ManagerFixture | undefined {
    return this.fixtures
      .filter((f) => f.status === "Upcoming")
      .sort((a, b) => a.date.localeCompare(b.date))[0];
  }
  get monthCount() {
    return this.fixtures.filter((f) => f.date.startsWith(this.selectedMonth))
      .length;
  }
  count(s: string) {
    return this.fixtures.filter((f) => f.status === s).length;
  }
  hasEvent(day: string) {
    return this.fixtures.some((f) => f.date === day);
  }
  shiftMonth(delta: number) {
    const d = new Date(this.selectedMonth + "-01T12:00:00");
    d.setMonth(d.getMonth() + delta);
    this.selectedMonth = d.toISOString().slice(0, 7);
    this.selectedDate = "";
  }
  empty(): ManagerFixture {
    return {
      id: "",
      opponent: "",
      competition: "Premier Division",
      date: this.today,
      time: "18:00",
      venue: "Neckar Arena",
      home: true,
      status: "Upcoming",
    };
  }
  open() {
    this.editing = false;
    this.draft = this.empty();
    this.dialogOpen = true;
  }
  edit(f: ManagerFixture) {
    this.editing = true;
    this.draft = { ...f };
    this.dialogOpen = true;
  }
  save() {
    if (!this.draft.opponent.trim()) return;
    if (this.editing)
      this.fixtures = this.fixtures.map((f) =>
        f.id === this.draft.id ? { ...this.draft } : f,
      );
    else
      this.fixtures = [
        { ...this.draft, id: "FIX-" + Date.now() },
        ...this.fixtures,
      ];
    this.selectedMonth = this.draft.date.slice(0, 7);
    this.selectedDate = this.draft.date;
    this.dialogOpen = false;
  }
}
