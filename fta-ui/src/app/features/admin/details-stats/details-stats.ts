import { Component } from "@angular/core";
@Component({
  selector: "app-details-stats",
  standalone: true,
  templateUrl: "./details-stats.html",
  styleUrl: "./details-stats.css",
})
export class DetailsStats {
  readonly metrics = [
    {
      label: "Registered users",
      value: "2,486",
      note: "Across all roles",
      icon: "bi-people",
    },
    {
      label: "Active teams",
      value: "64",
      note: "Registered clubs",
      icon: "bi-shield",
    },
    {
      label: "Tournaments",
      value: "18",
      note: "Current season",
      icon: "bi-trophy",
    },
    {
      label: "Upcoming matches",
      value: "126",
      note: "Scheduled fixtures",
      icon: "bi-calendar-event",
    },
    {
      label: "Stadiums",
      value: "42",
      note: "Managed venues",
      icon: "bi-building",
    },
    {
      label: "Platform health",
      value: "98.7%",
      note: "Operational availability",
      icon: "bi-activity",
    },
  ];
  readonly activity = [
    {
      title: "New team registration submitted",
      detail: "Stuttgart United · Team registry",
      time: "09:42",
      icon: "bi-shield-plus",
    },
    {
      title: "Tournament schedule updated",
      detail: "Continental Premier League · Matchday 14",
      time: "Yesterday",
      icon: "bi-calendar2-check",
    },
    {
      title: "Builder compliance renewed",
      detail: "ArenaWorks GmbH · Credentials",
      time: "Dec 03",
      icon: "bi-patch-check",
    },
  ];
  readonly services = [
    { name: "Player service", state: "Operational", uptime: "99.98%" },
    { name: "Team service", state: "Operational", uptime: "99.95%" },
    { name: "Tournament service", state: "Operational", uptime: "99.91%" },
    { name: "Match service", state: "Operational", uptime: "99.99%" },
  ];
}
