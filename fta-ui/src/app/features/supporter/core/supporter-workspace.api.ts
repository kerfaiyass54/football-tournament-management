import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable, switchMap } from "rxjs";
import { API_CONFIG } from "../../../shared/config/api.config";
export interface SupporterDetailsResponse { id: string; name: string; age: number; nationality: string; locationId: string | null; locationName: string; locationStreet: string; locationNumber: number | null; continent: string; }
export interface SupporterLocation { id: string; city: string; street: string; number: number; continent: string; }
export interface SupporterMatchRecord { id: string; homeTeamName: string; awayTeamName: string; tournamentName: string; venueName: string; date: string; time: string; status: string; }
export interface SupporterTournamentRecord { id: string; name: string; format: string; status: string; dateStart: string; dateEnd: string; teamCount: number; organizerName: string; }
export interface SupporterTicketRecord { id: string; homeTeam: string; awayTeam: string; match: string; competition: string; venue: string; date: string; kickoff: string; price: string; available: number; category: string; }
@Injectable({ providedIn: "root" })
export class SupporterWorkspaceApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = API_CONFIG.services.supporter;
  details(id: string): Observable<SupporterDetailsResponse> { return this.http.get<SupporterDetailsResponse>(`${this.baseUrl}/${encodeURIComponent(id)}/details`); }
  locations(): Observable<SupporterLocation[]> { return this.http.get<SupporterLocation[]>(`${this.baseUrl}/locations`); }
  matches(): Observable<unknown> { return this.http.get(`${this.baseUrl}/matches`); }
  matchDetails(): Observable<SupporterMatchRecord[]> { return this.http.get<SupporterMatchRecord[]>(`${this.baseUrl}/matches/details`); }
  tournaments(): Observable<unknown> { return this.http.get(`${this.baseUrl}/tournaments`); }
  tournamentDetails(): Observable<SupporterTournamentRecord[]> { return this.http.get<SupporterTournamentRecord[]>(`${this.baseUrl}/tournaments/details`); }
  tickets(): Observable<SupporterTicketRecord[]> { return this.http.get<SupporterTicketRecord[]>(`${this.baseUrl}/tickets`); }
  teams(page = 0, size = 20): Observable<unknown> { return this.http.get(`${this.baseUrl}/teams`, { params: new HttpParams().set("page", page).set("size", size) }); }
  teamRoster(teamId: string): Observable<any> { return this.http.get(`${API_CONFIG.services.team}/${encodeURIComponent(teamId)}/roster`); }
  purchase(supporterId: string, ticketId: string, date: string, quantity: number): Observable<unknown> { return this.http.post(`${this.baseUrl}/${encodeURIComponent(supporterId)}/tickets/${encodeURIComponent(ticketId)}/purchase`, { date, quantity }); }
  updateLocation(supporterId: string, locationId: string): Observable<SupporterDetailsResponse> { return this.http.patch(`${this.baseUrl}/${encodeURIComponent(supporterId)}/location`, { locationId }).pipe(switchMap(() => this.details(supporterId))); }
}
