export interface TeamPlayer {
  id: string;
  name: string;
  number: number;
  position: "Goalkeeper" | "Defender" | "Midfielder" | "Forward";
  age: number;
  nationality: string;
  appearances: number;
  goals: number;
  assists: number;
  status: "Available" | "Injured" | "Suspended";
}
export interface TeamManager {
  id: string;
  name: string;
  nationality: string;
  since: string;
  formation: string;
  contractUntil: string;
}
export interface TeamTransfer {
  id: string;
  playerName: string;
  direction: "Incoming" | "Outgoing";
  club: string;
  fee: number;
  status: "Opened" | "Negotiating" | "Completed" | "Cancelled";
  date: string;
}
export interface TeamTournament {
  id: string;
  name: string;
  season: string;
  stage: string;
  position: string;
  played: number;
  points: number;
}
export interface TeamFixture {
  id: string;
  opponent: string;
  competition: string;
  date: string;
  time: string;
  venue: string;
  home: boolean;
  status: "Upcoming" | "Completed" | "Postponed";
}
export interface TeamTraining {
  id: string;
  title: string;
  focus: string;
  date: string;
  time: string;
  location: string;
  attendance: number;
  status: "Planned" | "Completed" | "Cancelled";
}
export interface TeamFacility {
  id: string;
  name: string;
  type: "Stadium" | "Training field";
  location: string;
  capacity: number;
  surface: string;
  status: "Available" | "Maintenance" | "Booked";
}
