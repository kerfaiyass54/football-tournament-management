export const API_CONFIG = {
  baseUrl: '/api',
  services: {
    builder: '/builders',
    team: '/teams',
    player: '/players',
    organizer: '/organizers',
    referee: '/referees',
    manager: '/managers',
    supporter: '/supporters',
    location: '/locations',
    analytics: '/analytics'
  }
} as const;
