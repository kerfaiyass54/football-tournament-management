import { Component } from "@angular/core";
import { PlayerFixture } from "../../shared/player.models";
@Component({
  selector: "app-player-calendar",
  standalone: true,
  templateUrl: "./player-calendar.component.html",
  styleUrl: "./player-calendar.component.css",
})
export class PlayerCalendarComponent {
  showForm = false;
  selectedDay = 8;
  draft: any = { title: "", date: "", type: "Personal" };
  days = Array.from({ length: 31 }, (_, i) => i + 1);
  eventDays = [5, 8, 9, 11, 14, 17, 20, 22];
  events: PlayerFixture[] = [
    {
      id: "EV-01",
      title: "League fixture vs Rhein City",
      opponent: "Rhein City",
      date: "08 Dec 2026",
      time: "19:30",
      type: "Match",
      location: "Away stadium",
      status: "Upcoming",
    },
    {
      id: "EV-02",
      title: "Team technical training",
      opponent: "",
      date: "09 Dec 2026",
      time: "10:00",
      type: "Training",
      location: "Main pitch",
      status: "Upcoming",
    },
    {
      id: "EV-03",
      title: "Strength and conditioning",
      opponent: "",
      date: "11 Dec 2026",
      time: "09:30",
      type: "Training",
      location: "Performance gym",
      status: "Upcoming",
    },
    {
      id: "EV-04",
      title: "Recovery assessment",
      opponent: "",
      date: "14 Dec 2026",
      time: "11:00",
      type: "Medical",
      location: "Medical centre",
      status: "Upcoming",
    },
    {
      id: "EV-05",
      title: "League fixture vs Westfalen",
      opponent: "Westfalen",
      date: "17 Dec 2026",
      time: "18:00",
      type: "Match",
      location: "Home stadium",
      status: "Upcoming",
    },
  ];
  get matches() {
    return this.events.filter((e) => e.type === "Match").length;
  }
  get training() {
    return this.events.filter((e) => e.type === "Training").length;
  }
  get selectedEvents() {
    return this.events.filter(
      (e) => Number(e.date.slice(0, 2)) === this.selectedDay,
    );
  }
  add() {
    if (!this.draft.title.trim() || !this.draft.date) return;
    const d = new Date(this.draft.date + "T00:00:00");
    this.events.unshift({
      id: "EV-" + (this.events.length + 1),
      title: this.draft.title,
      opponent: "",
      date: d.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      time: "10:00",
      type: this.draft.type,
      location: "Club campus",
      status: "Upcoming",
    });
    this.showForm = false;
  }
}
