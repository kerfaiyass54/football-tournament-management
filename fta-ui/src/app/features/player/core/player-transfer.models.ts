export type PlayerTransferStatus =
  | "OPENED"
  | "PROPOSED"
  | "NEGOTIATING"
  | "ACCEPTED"
  | "REFUSED"
  | "COMPLETED"
  | "REJECTED"
  | "CANCELLED";

export interface PlayerTransferRecord {
  id: string;
  teamName: string;
  contractId?: string | null;
  transferDate: string;
  transferFee: number;
  currency: string;
  status: PlayerTransferStatus;
}
