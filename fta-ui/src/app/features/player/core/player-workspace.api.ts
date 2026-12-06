import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { PlayerTransferRecord } from "./player-transfer.models";
import { API_CONFIG } from "../../../shared/config/api.config";

export interface PlayerDetailsResponse {
  id: string; name: string; number: number; age: number; nationality: string;
  position: string; ability: number | null; situation: string; marketValue: number;
  height: number; weight: number; status: string; teamName: string;
}
export interface PlayerTimelineEntry { id: string; kind: string; date: string; time: string; title: string; subtitle: string; status: string; }
export interface PlayerCareerResponse { playerName: string; teamName: string; statistics: PlayerStatisticsResponse; matches: { id: string; date: string; time: string; opponentName: string; tournamentName: string; minutesPlayed: number | null; rating: number | null; goals: number | null; assists: number | null }[]; }
export interface PlayerStatisticsResponse {
  appearances: number; goals: number; assists: number; minutesPlayed: number; averageRating: number;
}
@Injectable({ providedIn: "root" })
export class PlayerWorkspaceApi {
  private readonly http = inject(HttpClient);
  private readonly playerUrl = API_CONFIG.services.player;
  private readonly matchUrl = API_CONFIG.services.match;
  private readonly injuryUrl = API_CONFIG.services.injury;
  private readonly trainingUrl = API_CONFIG.services.training;
  details(id: string): Observable<PlayerDetailsResponse> { return this.http.get<PlayerDetailsResponse>(`${this.playerUrl}/${encodeURIComponent(id)}/details`); }
  statistics(id: string): Observable<PlayerStatisticsResponse> { return this.http.get<PlayerStatisticsResponse>(`${this.playerUrl}/${encodeURIComponent(id)}/statistics`); }
  career(id: string): Observable<PlayerCareerResponse> { return this.http.get<PlayerCareerResponse>(`${this.playerUrl}/${encodeURIComponent(id)}/career`); }
  calendar(id: string): Observable<PlayerTimelineEntry[]> { return this.http.get<PlayerTimelineEntry[]>(`${this.playerUrl}/${encodeURIComponent(id)}/calendar`); }
  offers(id: string): Observable<PlayerTransferRecord[]> { return this.http.get<PlayerTransferRecord[]>(`${API_CONFIG.services.player}/players/${encodeURIComponent(id)}`); }
  participations(id: string): Observable<unknown[]> { return this.http.get<unknown[]>(`${this.matchUrl}/participations/player/${encodeURIComponent(id)}`); }
  injuries(id: string): Observable<unknown[]> { return this.http.get<unknown[]>(this.injuryUrl, { params: new HttpParams().set("playerId", id) }); }
  trainings(teamId: string): Observable<unknown[]> { return this.http.get<unknown[]>(`${this.trainingUrl}/trainings/teams/${encodeURIComponent(teamId)}`); }
  matches(teamId: string): Observable<unknown[]> { return this.http.get<unknown[]>(`${this.matchUrl}/matches/team/${encodeURIComponent(teamId)}`); }
}
