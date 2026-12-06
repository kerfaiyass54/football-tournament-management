export interface TeamOption {
  id: string;
  name: string;
  city: string;
}

export interface TeamPage<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
}

export interface ManagerSummary {
  id: string;
  name: string;
  yearOfBirth: number | null;
  status: string;
  nationality: string;
}

export interface TeamManagerInfoResponse {
  team: TeamOption;
  managers: ManagerSummary[];
  unavailableSources: string[];
}
