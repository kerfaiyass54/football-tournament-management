import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable, switchMap } from "rxjs";
export interface SupporterDetailsResponse { id: string; name: string; age: number; nationality: string; locationId: string | null; locationName: string; locationStreet: string; }
export interface SupporterLocation { id: string; city: string; street: string; number: number; continent: string; }
export interface SupporterTicketRecord { id: string; homeTeam: string; awayTeam: string; match: string; competition: string; venue: string; date: string; kickoff: string; price: string; available: number; category: string; }
@Injectable({ providedIn: "root" })
export class SupporterWorkspaceApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = "http://localhost:8091/supporters";
  details(id: string): Observable<SupporterDetailsResponse> { return this.http.get<SupporterDetailsResponse>(`${this.baseUrl}/${encodeURIComponent(id)}/details`); }
  locations(): Observable<SupporterLocation[]> { return this.http.get<SupporterLocation[]>(`${this.baseUrl}/locations`); }
  matches(): Observable<unknown> { return this.http.get(`${this.baseUrl}/matches`); }
  tournaments(): Observable<unknown> { return this.http.get(`${this.baseUrl}/tournaments`); }
  tickets(): Observable<SupporterTicketRecord[]> { return this.http.get<SupporterTicketRecord[]>(`${this.baseUrl}/tickets`); }
  teams(page = 0, size = 20): Observable<unknown> { return this.http.get(`${this.baseUrl}/teams`, { params: new HttpParams().set("page", page).set("size", size) }); }
  purchase(supporterId: string, ticketId: string, date: string, quantity: number): Observable<unknown> { return this.http.post(`${this.baseUrl}/${encodeURIComponent(supporterId)}/tickets/${encodeURIComponent(ticketId)}/purchase`, { date, quantity }); }
  updateLocation(supporterId: string, locationId: string): Observable<SupporterDetailsResponse> { return this.http.patch(`${this.baseUrl}/${encodeURIComponent(supporterId)}/location`, { locationId }).pipe(switchMap(() => this.details(supporterId))); }
}
