import { Component, OnInit, inject } from "@angular/core";
import { AdminWorkspaceApi } from "../core/admin-workspace.api";
import { AiWorkspaceApi, PlatformAnalyticsOverview } from "../../../shared/services/ai-workspace.api";

@Component({
  selector: "app-details-stats",
  standalone: true,
  templateUrl: "./details-stats.html",
  styleUrl: "./details-stats.css",
})
export class DetailsStats implements OnInit {
  private readonly api = inject(AdminWorkspaceApi);
  private readonly aiApi = inject(AiWorkspaceApi);

  loading = false;
  analyticsLoading = false;
  error = "";
  analyticsError = "";
  explanation = "";
  explaining = false;
  overview: PlatformAnalyticsOverview | null = null;

  readonly metrics = [
    { label: "Users", value: "—", note: "Platform accounts", icon: "bi-people" },
    { label: "Players", value: "—", note: "Registered player records", icon: "bi-person" },
    { label: "Teams", value: "—", note: "Registered clubs", icon: "bi-shield" },
    { label: "Managers", value: "—", note: "Registered managers", icon: "bi-person-badge" },
    { label: "Referees", value: "—", note: "Registered officials", icon: "bi-whistle" },
    { label: "Tournaments", value: "—", note: "Competition records", icon: "bi-trophy" },
    { label: "Matches", value: "—", note: "Scheduled and completed", icon: "bi-calendar-event" },
    { label: "Supporters", value: "—", note: "Supporter records", icon: "bi-people" },
    { label: "Stadiums", value: "—", note: "Registered venues", icon: "bi-building" },
    { label: "Builders", value: "—", note: "Facility providers", icon: "bi-cone-striped" },
    { label: "Locations", value: "—", note: "Registered locations", icon: "bi-geo-alt" },
    { label: "Organizers", value: "—", note: "Competition organizers", icon: "bi-calendar2-event" },
  ];

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.analyticsLoading = true;
    this.error = "";
    this.analyticsError = "";
    this.explanation = "";

    this.api.stats().subscribe({
      next: (stats) => {
        for (const metric of this.metrics) {
          const value = stats[metric.label.toLowerCase()];
          metric.value = value === undefined || value < 0 ? "Unavailable" : value.toLocaleString();
        }
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = "Admin statistics could not be loaded. Check that the Admin service is running.";
      },
    });

    this.aiApi.platformOverview().subscribe({
      next: (overview) => {
        this.overview = overview;
        this.analyticsLoading = false;
      },
      error: () => {
        this.analyticsLoading = false;
        this.analyticsError = "Python platform analytics is unavailable. Start the platform-analytics service.";
      },
    });
  }

  explain(): void {
    if (!this.overview || this.explaining) return;
    this.explaining = true;
    this.explanation = "";
    this.aiApi.explain(
      "Briefly explain the platform's service availability and entity totals for an administrator. Mention unavailable services without treating them as zero.",
      {
        generatedAt: this.overview.generated_at,
        configuredServices: this.overview.configured_services,
        availableServices: this.overview.available_services,
        totalEntities: this.overview.total_entities,
        services: this.overview.services,
      },
    ).subscribe({
      next: ({ answer }) => {
        this.explanation = answer;
        this.explaining = false;
      },
      error: () => {
        this.explanation = "The AI explainer is unavailable. The platform analytics data is still shown above.";
        this.explaining = false;
      },
    });
  }
}
