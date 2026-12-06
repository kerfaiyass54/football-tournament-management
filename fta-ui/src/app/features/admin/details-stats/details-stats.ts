import { Component, OnInit, inject } from "@angular/core";
import { AiWorkspaceApi, PlatformAnalyticsOverview } from "../../../shared/services/ai-workspace.api";

@Component({
  selector: "app-details-stats",
  standalone: true,
  templateUrl: "./details-stats.html",
  styleUrl: "./details-stats.css",
})
export class DetailsStats implements OnInit {
  private readonly aiApi = inject(AiWorkspaceApi);

  analyticsLoading = false;
  analyticsError = "";
  explanation = "";
  explaining = false;
  overview: PlatformAnalyticsOverview | null = null;

  readonly metrics = [
    { label: "Users", service: "users", value: "—", note: "Platform accounts", icon: "bi-people" },
    { label: "Players", service: "players", value: "—", note: "Registered player records", icon: "bi-person" },
    { label: "Teams", service: "teams", value: "—", note: "Registered clubs", icon: "bi-shield" },
    { label: "Managers", service: "managers", value: "—", note: "Registered managers", icon: "bi-person-badge" },
    { label: "Referees", service: "referees", value: "—", note: "Registered officials", icon: "bi-whistle" },
    { label: "Tournaments", service: "tournaments", value: "—", note: "Competition records", icon: "bi-trophy" },
    { label: "Matches", service: "matches", value: "—", note: "Scheduled and completed", icon: "bi-calendar-event" },
    { label: "Supporters", service: "supporters", value: "—", note: "Supporter records", icon: "bi-people" },
    { label: "Stadiums", service: "stadiums", value: "—", note: "Registered venues", icon: "bi-building" },
    { label: "Builders", service: "builders", value: "—", note: "Facility providers", icon: "bi-cone-striped" },
    { label: "Locations", service: "locations", value: "—", note: "Registered locations", icon: "bi-geo-alt" },
    { label: "Organizers", service: "organizers", value: "—", note: "Competition organizers", icon: "bi-calendar2-event" },
  ];

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.analyticsLoading = true;
    this.analyticsError = "";
    this.explanation = "";

    this.aiApi.platformOverview().subscribe({
      next: (overview) => {
        this.overview = overview;
        const byService = new Map(overview.services.map((service) => [service.service, service]));
        for (const metric of this.metrics) {
          const service = byService.get(metric.service);
          metric.value = !service?.configured
            ? "Not configured"
            : !service.available || service.entity_count === null
              ? "Unavailable"
              : service.entity_count.toLocaleString();
        }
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
