/**
 * Manually managed browser-facing origins for every backend service.
 *
 * Change a service host/port here when running the UI against another local
 * setup. Keep origins without a trailing slash.
 */
export const SERVICE_BASE_URLS = {
  admin: "http://localhost:8092",
  builder: "http://localhost:8053",
  team: "http://localhost:8054",
  player: "http://localhost:8051",
  manager: "http://localhost:8052",
  organizer: "http://localhost:8084",
  referee: "http://localhost:8100",
  supporter: "http://localhost:8091",
  tournament: "http://localhost:8056",
  match: "http://localhost:8057",
  ticket: "http://localhost:8058",
  stadium: "http://localhost:8059",
  training: "http://localhost:8040",
  injury: "http://localhost:8090",
  platformAnalytics: "http://localhost:8020",
  aiExplainer: "http://localhost:8021",
  tournamentStatistics: "http://localhost:8033",
  teamStatistics: "http://localhost:8032",
} as const;
