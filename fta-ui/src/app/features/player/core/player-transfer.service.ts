import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { PlayerTransferRecord } from "./player-transfer.models";

@Injectable({ providedIn: "root" })
export class PlayerTransferService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = "http://localhost:8051/transfers";

  getTransfers(playerId: string): Observable<PlayerTransferRecord[]> {
    return this.http.get<PlayerTransferRecord[]>(
      `${this.baseUrl}/players/${encodeURIComponent(playerId)}`,
    );
  }

  decide(
    playerId: string,
    transferId: string,
    accepted: boolean,
  ): Observable<PlayerTransferRecord> {
    const params = new HttpParams().set("accepted", String(accepted));
    return this.http.patch<PlayerTransferRecord>(
      `${this.baseUrl}/${encodeURIComponent(transferId)}/players/${encodeURIComponent(playerId)}/decision`,
      {},
      { params },
    );
  }
}
