import { Component } from "@angular/core";
import { TrainingSession } from "../../shared/player.models";
@Component({
  selector: "app-player-training",
  standalone: true,
  templateUrl: "./player-training.component.html",
  styleUrl: "./player-training.component.css",
})
export class PlayerTrainingComponent {
  showForm = false;
  filter = "All";
  draft: any = { title: "", date: "", category: "Technical" };
  sessions: TrainingSession[] = [
    {
      id: "TS-01",
      title: "Finishing and movement",
      category: "Technical",
      date: "2026-12-08",
      startTime: "10:00",
      duration: 90,
      location: "Main pitch",
      intensity: "High",
      status: "Scheduled",
    },
    {
      id: "TS-02",
      title: "Strength and conditioning",
      category: "Strength",
      date: "2026-12-09",
      startTime: "09:30",
      duration: 75,
      location: "Performance gym",
      intensity: "Medium",
      status: "Scheduled",
    },
    {
      id: "TS-03",
      title: "Mobility and recovery",
      category: "Recovery",
      date: "2026-12-05",
      startTime: "11:00",
      duration: 45,
      location: "Recovery centre",
      intensity: "Low",
      status: "Completed",
    },
  ];
  get filtered() {
    return this.filter === "All"
      ? this.sessions
      : this.sessions.filter((s) => s.status === this.filter);
  }
  get completed() {
    return this.sessions.filter((s) => s.status === "Completed").length;
  }
  month(d: string) {
    return new Date(d + "T00:00:00").toLocaleDateString("en", {
      month: "short",
    });
  }
  toggle(s: TrainingSession) {
    s.status = s.status === "Completed" ? "Scheduled" : "Completed";
  }
  add() {
    if (!this.draft.title.trim() || !this.draft.date) return;
    this.sessions.unshift({
      id: "TS-" + (this.sessions.length + 1),
      title: this.draft.title,
      category: this.draft.category,
      date: this.draft.date,
      startTime: "10:00",
      duration: 60,
      location: "Training centre",
      intensity: "Medium",
      status: "Scheduled",
    });
    this.showForm = false;
  }
}
