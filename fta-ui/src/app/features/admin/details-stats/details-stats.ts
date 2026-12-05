import { Component, OnInit, inject } from "@angular/core";
import { AdminWorkspaceApi } from "../core/admin-workspace.api";

@Component({
  selector: "app-details-stats",
  standalone: true,
  templateUrl: "./details-stats.html",
  styleUrl: "./details-stats.css",
})
export class DetailsStats implements OnInit {
  private readonly api = inject(AdminWorkspaceApi);
  loading = false;
  error = "";
  readonly metrics = [
    { label: "Users", value: "—", note: "Keycloak accounts", icon: "bi-people" },
    { label: "Players", value: "—", note: "Registered player records", icon: "bi-person" },
    { label: "Teams", value: "—", note: "Registered clubs", icon: "bi-shield" },
    { label: "Managers", value: "—", note: "Registered managers", icon: "bi-person-badge" },
    { label: "Referees", value: "—", note: "Registered officials", icon: "bi-whistle" },
    { label: "Tournaments", value: "—", note: "Competition records", icon: "bi-trophy" },
    { label: "Matches", value: "—", note: "Scheduled and completed", icon: "bi-calendar-event" },
    { label: "Supporters", value: "—", note: "Supporter accounts", icon: "bi-people" },
    { label: "Stadiums", value: "—", note: "Registered venues", icon: "bi-building" },
    { label: "Builders", value: "—", note: "Facility providers", icon: "bi-cone-striped" },
    { label: "Locations", value: "—", note: "Supporter addresses", icon: "bi-geo-alt" },
    { label: "Organizers", value: "—", note: "Competition organizers", icon: "bi-calendar2-event" },
  ];
  readonly activity: { title: string; detail: string; time: string; icon: string }[] = [];
  readonly services: { name: string; state: string; uptime: string }[] = [];

  ngOnInit(): void { this.load(); }
  load(): void {
    this.loading = true; this.error = "";
    this.api.stats().subscribe({
      next: (stats) => {
        for (const metric of this.metrics) {
          const key = metric.label.toLowerCase();
          const value = stats[key];
          metric.value = value === undefined || value < 0 ? "Unavailable" : value.toLocaleString();
        }
        this.loading = false;
      },
      error: () => { this.loading = false; this.error = "Platform statistics could not be loaded."; },
    });
  }
}
