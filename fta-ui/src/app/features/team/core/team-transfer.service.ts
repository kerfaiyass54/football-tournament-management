import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import {
import { API_CONFIG } from "../../../shared/config/api.config";
  PlayerCandidate,
  TeamOption,
  TeamPage,
  TeamTransferPage,
  TeamTransferRecord,
  TransferTerms,
} from "./team-transfer.models";

@Injectable({ providedIn: "root" })
export class TeamTransferService {
  private readonly http = inject(HttpClient);
  private readonly teamUrl = API_CONFIG.services.team;

  getTeams(): Observable<TeamPage<TeamOption>> {
    return this.http.get<TeamPage<TeamOption>>(
      `${this.teamUrl}?page=0&size=100&sort=name,asc`,
    );
  }

  getTransfers(
    teamId: string,
    page = 0,
    size = 100,
  ): Observable<TeamTransferPage> {
    return this.http.get<TeamTransferPage>(
      `${this.teamUrl}/${encodeURIComponent(teamId)}/transfers?page=${page}&size=${size}`,
    );
  }

  searchPlayers(
    teamId: string,
    name: string,
  ): Observable<TeamPage<PlayerCandidate>> {
    const params = new URLSearchParams({
      name,
      excludeTeamId: teamId,
      page: "0",
      size: "50",
    });
    return this.http.get<TeamPage<PlayerCandidate>>(
      `${this.teamUrl}/${encodeURIComponent(teamId)}/transfers/players/search?${params.toString()}`,
    );
  }

  createTransfer(
    teamId: string,
    playerId: string,
    terms: TransferTerms,
  ): Observable<TeamTransferRecord> {
    return this.http.post<TeamTransferRecord>(
      `${this.teamUrl}/${encodeURIComponent(teamId)}/transfers`,
      {
        playerId,
        teamId,
        contractId: terms.contractId || null,
        transferDate: terms.transferDate,
        transferFee: terms.transferFee,
        currency: terms.currency,
      },
    );
  }

  decide(
    teamId: string,
    transferId: string,
    action: "PAY" | "CLOSE",
  ): Observable<TeamTransferRecord> {
    return this.http.patch<TeamTransferRecord>(
      `${this.teamUrl}/${encodeURIComponent(teamId)}/transfers/${encodeURIComponent(transferId)}/decision`,
      { action },
    );
  }
}
