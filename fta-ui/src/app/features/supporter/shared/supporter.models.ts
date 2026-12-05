export interface SupporterProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  nationality: string;
  favoriteTeam: string;
  memberSince: string;
  homeCity: string;
  homeVenue: string;
}
export interface SupporterTournament {
  id: string;
  name: string;
  season: string;
  location: string;
  startDate: string;
  endDate: string;
  teams: number;
  status: "Live" | "Upcoming" | "Completed";
  prize: string;
}
export interface SupporterTeam {
  id: string;
  name: string;
  shortName: string;
  city: string;
  founded: number;
  league: string;
  position: number;
  points: number;
  players: SupporterPlayer[];
}
export interface SupporterPlayer {
  id: string;
  name: string;
  number: number;
  position: string;
  age: number;
  nationality: string;
  appearances: number;
  goals: number;
  assists: number;
}
export interface SupporterTicket {
  id: string;
  match: string;
  homeTeam: string;
  awayTeam: string;
  competition: string;
  venue: string;
  date: string;
  kickoff: string;
  section: string;
  seat: string;
  price: number;
  available: number;
  category: "Standard" | "Premium" | "VIP";
}
