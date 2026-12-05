import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { TeamTraining } from "../../models/team.models";
import { TeamDialogComponent } from "../../shared/team-dialog.component";
@Component({
  selector: "app-team-trainings",
  standalone: true,
  imports: [FormsModule, TeamDialogComponent],
  templateUrl: "./team-trainings.component.html",
  styleUrl: "./team-trainings.component.css",
})
export class TeamTrainingsComponent {
  trainings: TeamTraining[] = [
    {
      id: "s1",
      title: "First team tactical session",
      focus: "Tactical",
      date: "2026-12-06",
      time: "09:30",
      location: "Main training ground",
      attendance: 22,
      status: "Planned",
    },
    {
      id: "s2",
      title: "Strength & conditioning",
      focus: "Fitness",
      date: "2026-12-07",
      time: "10:00",
      location: "Performance centre",
      attendance: 20,
      status: "Planned",
    },
    {
      id: "s3",
      title: "Set-piece routines",
      focus: "Set pieces",
      date: "2026-12-08",
      time: "11:00",
      location: "Pitch 2",
      attendance: 18,
      status: "Planned",
    },
    {
      id: "s4",
      title: "Recovery and mobility",
      focus: "Recovery",
      date: "2026-12-04",
      time: "09:00",
      location: "Performance centre",
      attendance: 19,
      status: "Completed",
    },
    {
      id: "s5",
      title: "Technical finishing drills",
      focus: "Technical",
      date: "2026-12-03",
      time: "15:30",
      location: "Pitch 1",
      attendance: 21,
      status: "Completed",
    },
  ];
  carouselIndex = 0;
  get carouselItems() {
    const today = this.todayIso();
    return this.trainings
      .filter((session) => session.status === "Planned" && session.date >= today)
      .sort((a, b) => a.date.localeCompare(b.date));
  }
  get nextTraining() {
    return this.carouselItems[0] ?? null;
  }
  private todayIso() {
    const now = new Date();
    return new Date(now.getTime() - now.getTimezoneOffset() * 60_000)
      .toISOString()
      .slice(0, 10);
  }
  get focusBreakdown() {
    const totals = new Map<string, number>();
    this.trainings.forEach((session) => totals.set(session.focus, (totals.get(session.focus) ?? 0) + 1));
    return [...totals.entries()].map(([focus, count]) => ({ focus, count, share: Math.round((count / Math.max(1, this.trainings.length)) * 100) }));
  }
  get completionRate() { return Math.round((this.count("Completed") / Math.max(1, this.trainings.length)) * 100); }
  get plannedCount() { return this.count("Planned"); }
  previousSession() { this.carouselIndex = Math.max(0, this.carouselIndex - 1); }
  nextSession() { this.carouselIndex = Math.min(Math.max(0, this.carouselItems.length - 1), this.carouselIndex + 1); }
  search = "";
  statusFilter = "All statuses";
  dialogOpen = false;
  editing = false;
  draft: Partial<TeamTraining> = {};
  get filtered() {
    const q = this.search.toLowerCase();
    return this.trainings.filter(
      (t) =>
        (t.title.toLowerCase().includes(q) ||
          t.focus.toLowerCase().includes(q)) &&
        (this.statusFilter === "All statuses" ||
          t.status === this.statusFilter),
    );
  }
  get averageAttendance() {
    return Math.round(
      (this.trainings.reduce((s, t) => s + t.attendance, 0) /
        Math.max(1, this.trainings.length) /
        24) *
        100,
    );
  }
  count(status: TeamTraining["status"]) {
    return this.trainings.filter((t) => t.status === status).length;
  }
  day(date: string) {
    return new Date(date + "T12:00:00").getDate().toString().padStart(2, "0");
  }
  month(date: string) {
    return new Date(date + "T12:00:00")
      .toLocaleDateString("en", { month: "short" })
      .toUpperCase();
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
      focus: "Tactical",
      date: "2026-12-06",
      time: "09:30",
      location: "Main training ground",
      attendance: 22,
      status: "Planned",
    };
    this.dialogOpen = true;
  }
  edit(t: TeamTraining) {
    this.editing = true;
    this.draft = { ...t };
    this.dialogOpen = true;
  }
  save() {
    if (!this.draft.title?.trim()) return;
    const item = {
      ...this.draft,
      id: this.draft.id ?? "s" + Date.now(),
      attendance: Number(this.draft.attendance ?? 0),
    } as TeamTraining;
    if (this.editing)
      this.trainings = this.trainings.map((t) => (t.id === item.id ? item : t));
    else this.trainings = [item, ...this.trainings];
    this.carouselIndex = 0;
    this.dialogOpen = false;
  }
  complete(t: TeamTraining) {
    this.trainings = this.trainings.map((x) =>
      x.id === t.id ? { ...x, status: "Completed" } : x,
    );
    this.carouselIndex = Math.min(
      this.carouselIndex,
      Math.max(0, this.carouselItems.length - 1),
    );
  }
  remove(id: string) {
    this.trainings = this.trainings.filter((t) => t.id !== id);
    this.carouselIndex = Math.min(
      this.carouselIndex,
      Math.max(0, this.carouselItems.length - 1),
    );
  }
}
