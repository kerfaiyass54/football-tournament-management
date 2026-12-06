import { ApiConfig } from "../models/api-config.model";
import { SERVICE_BASE_URLS } from "../../../environments/service-urls";

/**
 * Canonical API roots used by Angular services.
 * Hostnames and ports are managed only in environments/service-urls.ts.
 */
export const API_CONFIG = {
  baseUrl: "",
  services: {
    admin: `${SERVICE_BASE_URLS.admin}/admin`,
    builder: `${SERVICE_BASE_URLS.builder}/builder`,
    team: `${SERVICE_BASE_URLS.team}/team`,
    player: `${SERVICE_BASE_URLS.player}/player`,
    manager: `${SERVICE_BASE_URLS.manager}/manager`,
    organizer: `${SERVICE_BASE_URLS.organizer}/organizer`,
    referee: `${SERVICE_BASE_URLS.referee}/referee`,
    supporter: `${SERVICE_BASE_URLS.supporter}/supporters`,
    tournament: `${SERVICE_BASE_URLS.tournament}/tournaments`,
    match: SERVICE_BASE_URLS.match,
    stadium: `${SERVICE_BASE_URLS.stadium}/stadiums`,
    training: SERVICE_BASE_URLS.training,
    injury: `${SERVICE_BASE_URLS.injury}/injuries`,
    analytics: `${SERVICE_BASE_URLS.platformAnalytics}/api/v1/analytics`,
    explainer: SERVICE_BASE_URLS.aiExplainer,
    tournamentStatistics: SERVICE_BASE_URLS.tournamentStatistics,
  },
} as const satisfies ApiConfig;
