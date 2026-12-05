export type OrganizerStatus = "Active" | "Pending" | "Suspended";
export type CompetitionStatus =
  "Upcoming" | "Ongoing" | "Completed" | "Cancelled";
export type MatchStatus =
  "Scheduled" | "Live" | "Completed" | "Postponed" | "Cancelled";
export interface OrganizerProfile {
  id: string;
  name: string;
  organization: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  founded: number;
  status: OrganizerStatus;
}
export interface OrganizerTournament {
  id: string;
  name: string;
  season: string;
  format: string;
  startDate: string;
  endDate: string;
  teams: number;
  status: CompetitionStatus;
}
export interface OrganizerReferee {
  id: string;
  name: string;
  email: string;
  phone: string;
  license: string;
  level: string;
  matches: number;
  status: OrganizerStatus;
}
export interface OrganizerTeam {
  id: string;
  name: string;
  shortName: string;
  city: string;
  coach: string;
  players: number;
  played: number;
  points: number;
  status: "Registered" | "Pending" | "Withdrawn";
}
export interface OrganizerMatch {
  id: string;
  homeTeam: string;
  awayTeam: string;
  tournament: string;
  date: string;
  time: string;
  venue: string;
  referee: string;
  status: MatchStatus;
  homeScore?: number;
  awayScore?: number;
}
export interface TicketBatch {
  id: string;
  matchId: string;
  category: string;
  price: number;
  capacity: number;
  sold: number;
  status: "On sale" | "Paused" | "Sold out";
}
