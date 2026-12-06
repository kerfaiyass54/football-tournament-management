import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { API_CONFIG } from "../../../shared/config/api.config";
export interface AdminUser { id: string; username: string; email?: string; firstName?: string; lastName?: string; enabled: boolean; }
export interface AdminLocation { id: string; city: string; street: string; number: number; }
@Injectable({ providedIn: "root" })
export class AdminWorkspaceApi {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = API_CONFIG.services.admin;
  users(page = 0, size = 25, search = ""): Observable<AdminUser[]> {
    let params = new HttpParams().set("page", page).set("size", size);
    if (search.trim()) params = params.set("search", search.trim());
    return this.http.get<AdminUser[]>(`${this.baseUrl}/users`, { params });
  }
  userCount(): Observable<number> { return this.http.get<number>(`${this.baseUrl}/users/count`); }
  createUser(request: { username: string; email: string; firstName: string; lastName: string; password: string; enabled: boolean }): Observable<AdminUser> { return this.http.post<AdminUser>(`${this.baseUrl}/users`, request); }
  setEnabled(id: string, value: boolean): Observable<AdminUser> { return this.http.patch<AdminUser>(`${this.baseUrl}/users/${encodeURIComponent(id)}/enabled`, {}, { params: new HttpParams().set("value", value) }); }
  setRoles(id: string, roles: string[]): Observable<void> { return this.http.put<void>(`${this.baseUrl}/users/${encodeURIComponent(id)}/roles`, { roles }); }
  deleteUser(id: string): Observable<void> { return this.http.delete<void>(`${this.baseUrl}/users/${encodeURIComponent(id)}`); }
  locations(): Observable<AdminLocation[]> { return this.http.get<AdminLocation[]>(`${this.baseUrl}/locations`); }
  createLocation(request: Omit<AdminLocation, "id">): Observable<AdminLocation> { return this.http.post<AdminLocation>(`${this.baseUrl}/locations`, request); }
  updateLocation(id: string, request: Omit<AdminLocation, "id">): Observable<AdminLocation> { return this.http.put<AdminLocation>(`${this.baseUrl}/locations/${encodeURIComponent(id)}`, request); }
  deleteLocation(id: string): Observable<void> { return this.http.delete<void>(`${this.baseUrl}/locations/${encodeURIComponent(id)}`); }
  stats(): Observable<Record<string, number>> { return this.http.get<Record<string, number>>(`${this.baseUrl}/stats`); }
}
