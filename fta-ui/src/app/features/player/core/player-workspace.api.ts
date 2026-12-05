import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { PlayerTransferRecord } from "./player-transfer.models";

export interface PlayerDetailsResponse {
  id: string;
  name: string;
  number: number;
  age: number;
  nationality: string;
  position: string;
  ability: number;
  situation: string;
  marketValue: number;
  height: number;
  weight: number;
  status: string;
  teamName: string;
}

@Injectable({ providedIn: "root" })
export class PlayerWorkspaceApi {
  private readonly http = inject(HttpClient);
  private readonly playerUrl = "http://localhost:8051/player";
  private readonly matchUrl = "http://localhost:8057";
  private readonly injuryUrl = "http://localhost:8085/injuries";
  private readonly trainingUrl = "http://localhost:8040";

  details(playerId: string): Observable<PlayerDetailsResponse> {
    return this.http.get<PlayerDetailsResponse>(
      `${this.playerUrl}/${encodeURIComponent(playerId)}/details`,
    );
  }

  offers(playerId: string): Observable<PlayerTransferRecord[]> {
    return this.http.get<PlayerTransferRecord[]>(
      `http://localhost:8051/transfers/players/${encodeURIComponent(playerId)}`,
    );
  }

  participations(playerId: string): Observable<unknown[]> {
    return this.http.get<unknown[]>(
      `${this.matchUrl}/participations/player/${encodeURIComponent(playerId)}`,
    );
  }

  injuries(playerId: string): Observable<unknown[]> {
    const params = new HttpParams().set("playerId", playerId);
    return this.http.get<unknown[]>(this.injuryUrl, { params });
  }

  trainings(teamId: string): Observable<unknown[]> {
    return this.http.get<unknown[]>(
      `${this.trainingUrl}/trainings/teams/${encodeURIComponent(teamId)}`,
    );
  }

  matches(teamId: string): Observable<unknown[]> {
    return this.http.get<unknown[]>(
      `${this.matchUrl}/matches/teams/${encodeURIComponent(teamId)}`,
    );
  }
}
