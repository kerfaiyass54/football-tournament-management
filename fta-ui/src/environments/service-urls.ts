/**
 * Browser-facing service roots. Core domain APIs are routed through the
 * Keycloak-protected Spring Cloud Gateway. The gateway owns downstream ports.
 */
const GATEWAY = "http://localhost:8080";

export const SERVICE_BASE_URLS = {
  admin: `${GATEWAY}/api/admin`,
  identity: `${GATEWAY}/api/identity`,
  builder: `${GATEWAY}/api/builder`,
  team: `${GATEWAY}/api/team`,
  player: `${GATEWAY}/api/player`,
  manager: `${GATEWAY}/api/manager`,
  organizer: `${GATEWAY}/api/organizer`,
  referee: `${GATEWAY}/api/referee`,
  supporter: `${GATEWAY}/api/supporter`,
  tournament: `${GATEWAY}/api/tournament`,
  match: `${GATEWAY}/api/match`,
  ticket: `${GATEWAY}/api/ticket`,
  stadium: `${GATEWAY}/api/stadium`,
  training: `${GATEWAY}/api/training`,
  injury: `${GATEWAY}/api/injury`,
  platformAnalytics: `${GATEWAY}/api/analytics`,
  aiExplainer: `${GATEWAY}/api/ai-explainer`,
  tournamentStatistics: `${GATEWAY}/api/tournament-statistics`,
  teamStatistics: `${GATEWAY}/api/team-statistics`,
} as const;
