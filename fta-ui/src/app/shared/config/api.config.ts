import { ApiConfig } from "../models/api-config.model";

/**
 * Browser-facing service prefixes. In local development Angular's proxy.conf.json
 * forwards these same-origin paths to the independently running services.
 */
export const API_CONFIG = {
  baseUrl: "",
  services: {
    admin: "/proxy-admin/admin",
    builder: "/proxy-builder/builder",
    team: "/proxy-team/team",
    player: "/proxy-player/player",
    manager: "/proxy-manager/manager",
    organizer: "/proxy-organizer/organizer",
    referee: "/proxy-referee/referee",
    supporter: "/proxy-supporter/supporters",
    tournament: "/proxy-tournament/tournaments",
    match: "/proxy-match",
    stadium: "/proxy-stadium/stadiums",
    training: "/proxy-train",
    injury: "/proxy-injury/injuries",
    analytics: "/proxy-ai-analytics/api/v1/analytics",
    explainer: "/proxy-ai-explainer",
    tournamentStatistics: "/proxy-ai-tournament-statistics",
  },
} as const satisfies ApiConfig;
