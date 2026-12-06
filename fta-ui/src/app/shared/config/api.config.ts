import { ApiConfig } from "../models/api-config.model";
import { SERVICE_BASE_URLS } from "../../../environments/service-urls";

/**
 * Canonical API roots used by Angular services.
 * Hostnames and ports are managed only in environments/service-urls.ts.
 * Keep service-specific paths here so feature components never hard-code origins.
 */
export const API_CONFIG = {
  baseUrl: "",
  services: {
    admin: `${SERVICE_BASE_URLS.admin}/admin`,
    identity: SERVICE_BASE_URLS.identity,
    builder: `${SERVICE_BASE_URLS.builder}/builder`,
    team: `${SERVICE_BASE_URLS.team}/team`,
    player: `${SERVICE_BASE_URLS.player}/player`,
    contract: `${SERVICE_BASE_URLS.player}/contracts`,
    transfers: `${SERVICE_BASE_URLS.player}/transfers`,
    manager: `${SERVICE_BASE_URLS.manager}/manager`,
    organizer: `${SERVICE_BASE_URLS.organizer}/organizer`,
    referee: `${SERVICE_BASE_URLS.referee}/referee`,
    supporter: `${SERVICE_BASE_URLS.supporter}/supporters`,
    tournament: `${SERVICE_BASE_URLS.tournament}/tournaments`,
    match: SERVICE_BASE_URLS.match,
    ticket: `${SERVICE_BASE_URLS.ticket}/tickets`,
    stadium: `${SERVICE_BASE_URLS.stadium}/stadiums`,
    training: SERVICE_BASE_URLS.training,
    injury: `${SERVICE_BASE_URLS.injury}/injuries`,
    analytics: `${SERVICE_BASE_URLS.platformAnalytics}/api/v1/analytics`,
    explainer: SERVICE_BASE_URLS.aiExplainer,
    tournamentStatistics: SERVICE_BASE_URLS.tournamentStatistics,
    teamStatistics: SERVICE_BASE_URLS.teamStatistics,
  },
} as const satisfies ApiConfig;
