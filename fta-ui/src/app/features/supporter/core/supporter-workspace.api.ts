import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";

export interface SupporterDetailsResponse {
  id: string;
  name: string;
  age: number;
  nationality: string;
  locationId: string | null;
  locationName: string;
  locationStreet: string;
}
export interface SupporterLocation {
  id: string;
  city: string;
  street: string;
  number: number;
  continent: string;
}

@Injectable({ providedIn: "root" })
export class SupporterWorkspaceApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = "http://localhost:8050/supporters";

  details(supporterId: string): Observable<SupporterDetailsResponse> {
    return this.http.get<SupporterDetailsResponse>(
      `${this.baseUrl}/${encodeURIComponent(supporterId)}/details`,
    );
  }
  locations(): Observable<SupporterLocation[]> {
    return this.http.get<SupporterLocation[]>(`${this.baseUrl}/locations`);
  }
  matches(): Observable<unknown> {
    return this.http.get(`${this.baseUrl}/matches`);
  }
  tournaments(): Observable<unknown> {
    return this.http.get(`${this.baseUrl}/tournaments`);
  }
  teams(page = 0, size = 20): Observable<unknown> {
    const params = new HttpParams().set("page", page).set("size", size);
    return this.http.get(`${this.baseUrl}/teams`, { params });
  }
  purchase(supporterId: string, ticketId: string, date: string, quantity: number): Observable<unknown> {
    return this.http.post(
      `${this.baseUrl}/${encodeURIComponent(supporterId)}/tickets/${encodeURIComponent(ticketId)}/purchase`,
      { date, quantity },
    );
  }
  updateLocation(supporterId: string, locationId: string): Observable<SupporterDetailsResponse> {
    return this.http.patch<SupporterDetailsResponse>(
      `${this.baseUrl}/${encodeURIComponent(supporterId)}/location`,
      { locationId },
    );
  }
}
