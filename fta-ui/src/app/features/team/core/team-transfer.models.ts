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

export interface PlayerCandidate {
  id: string;
  name: string;
  nationality: string;
  position: string;
  ability: number | null;
  marketValue: number;
  teamId?: string | null;
  number?: number;
}

export type TransferStatus =
  | "OPENED"
  | "PROPOSED"
  | "NEGOTIATING"
  | "ACCEPTED"
  | "REFUSED"
  | "COMPLETED"
  | "REJECTED"
  | "CANCELLED";

export interface TeamTransferRecord {
  id: string;
  playerId: string;
  playerName: string;
  playerNationality?: string;
  playerPosition?: string;
  teamId: string;
  transferDate: string;
  transferFee: number;
  currency: string;
  contractId?: string | null;
  status: TransferStatus;
}

export interface TransferTerms {
  transferDate: string;
  transferFee: number;
  currency: string;
  contractId: string;
}

export interface TeamTransferPage {
  content: TeamTransferRecord[];
  totalElements: number;
  totalPages: number;
}
