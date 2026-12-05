export interface PlayerProfile {
  id: string;
  name: string;
  shirtNumber: number;
  position: string;
  nationality: string;
  dateOfBirth: string;
  heightCm: number;
  preferredFoot: string;
  currentTeam: string;
  joinedAt: string;
  appearances: number;
  goals: number;
  assists: number;
  status: "Available" | "Injured" | "Recovering";
}
export interface PlayerTransfer {
  id: string;
  fromTeam: string;
  toTeam: string;
  date: string;
  type: "Permanent" | "Loan";
  fee: number;
  status: "Opened" | "Under review" | "Accepted" | "Rejected" | "Cancelled";
}
export interface PlayerContract {
  id: string;
  team: string;
  startDate: string;
  endDate: string;
  salary: number;
  bonus: number;
  status: "Active" | "Pending" | "Expired";
}
export interface TrainingSession {
  id: string;
  title: string;
  category: string;
  date: string;
  startTime: string;
  duration: number;
  location: string;
  intensity: "Low" | "Medium" | "High";
  status: "Scheduled" | "Completed" | "Missed";
}
export interface PlayerFixture {
  id: string;
  title: string;
  opponent: string;
  date: string;
  time: string;
  type: "Match" | "Training" | "Medical" | "Personal";
  location: string;
  status: "Upcoming" | "Completed" | "Cancelled";
}
