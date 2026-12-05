export type ManagerOfferStatus =
  "Pending" | "Accepted" | "Rejected" | "Expired";
export interface ManagerProfile {
  id: string;
  name: string;
  email: string;
  nationality: string;
  experienceYears: number;
  license: string;
  currentTeam: string;
  role: string;
  joinedAt: string;
  winRate: number;
  matchesManaged: number;
  trophies: number;
  status: string;
}
export interface ManagerCareer {
  id: string;
  teamName: string;
  competition: string;
  role: string;
  startDate: string;
  endDate: string;
  matches: number;
  wins: number;
  trophies: number;
}
export interface ManagerOffer {
  id: string;
  teamName: string;
  competition: string;
  role: string;
  salary: number;
  duration: string;
  sentAt: string;
  expiresAt: string;
  status: ManagerOfferStatus;
}
export interface SquadPlayer {
  id: string;
  name: string;
  number: number;
  position: string;
  age: number;
  nationality: string;
  fitness: number;
}
export interface ManagerFixture {
  id: string;
  opponent: string;
  competition: string;
  date: string;
  time: string;
  venue: string;
  home: boolean;
  status: "Upcoming" | "Completed" | "Postponed";
}
export interface ManagerTournament {
  id: string;
  name: string;
  season: string;
  stage: string;
  position: number;
  points: number;
  played: number;
  status: "Active" | "Upcoming" | "Completed";
}
