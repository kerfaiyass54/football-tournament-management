import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { API_CONFIG } from "../config/api.config";

export interface PlatformServiceMetric {
  service: string;
  configured: boolean;
  available: boolean;
  entity_count: number | null;
  error: string | null;
}

export interface PlatformAnalyticsOverview {
  generated_at: string;
  configured_services: number;
  available_services: number;
  total_entities: number;
  services: PlatformServiceMetric[];
}

export interface AnalyticsEntityPage {
  service: string;
  page: number;
  size: number;
  total: number | null;
  items: Record<string, unknown>[];
}

@Injectable({ providedIn: "root" })
export class AiWorkspaceApi {
  private readonly http = inject(HttpClient);
  private readonly analyticsUrl = API_CONFIG.services.analytics;
  private readonly explainerUrl = API_CONFIG.services.explainer;

  platformOverview(): Observable<PlatformAnalyticsOverview> {
    return this.http.get<PlatformAnalyticsOverview>(`${this.analyticsUrl}/overview`);
  }

  entities(service: string, page = 0, size = 20): Observable<AnalyticsEntityPage> {
    const params = new HttpParams().set("page", page).set("size", size);
    return this.http.get<AnalyticsEntityPage>(
      `${this.analyticsUrl}/entities/${encodeURIComponent(service)}`,
      { params },
    );
  }

  explain(question: string, jsonResponse: Record<string, unknown>): Observable<{ answer: string }> {
    return this.http.post<{ answer: string }>(`${this.explainerUrl}/explain`, {
      question,
      json_response: jsonResponse,
    });
  }

  tournamentStatistics(tournamentId: string): Observable<Record<string, unknown>> {
    return this.http.get<Record<string, unknown>>(
      `${API_CONFIG.services.tournamentStatistics}/tournaments/${encodeURIComponent(tournamentId)}/statistics`,
    );
  }
}
