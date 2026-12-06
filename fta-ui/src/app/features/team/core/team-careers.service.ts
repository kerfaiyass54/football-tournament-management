import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { API_CONFIG } from "../../../shared/config/api.config";

export interface TeamCareer {
  id: string; managerId: string; teamId: string; duration: number; yearStart: number;
  renewable: boolean; status: string; salary?: number;
}
export interface ManagerCandidate {
  id: string; name: string; yearOfBirth: number; status: string; nationality: string;
}
export interface TeamManagerSummary { id: string; name: string; status: string; nationality: string; }
export interface TeamPage<T> { content: T[]; totalElements: number; totalPages: number; }

@Injectable({ providedIn: "root" })
export class TeamCareersService {
  private readonly http = inject(HttpClient);
  getManagers(): Observable<TeamPage<ManagerCandidate>> {
    return this.http.get<TeamPage<ManagerCandidate>>(`${API_CONFIG.services.manager}/?page=0&size=100`);
  }
  getCareers(teamId: string): Observable<TeamCareer[]> {
    return this.http.get<TeamCareer[]>(`${API_CONFIG.services.manager}/careers/teams/${encodeURIComponent(teamId)}`);
  }
  getCurrentManagers(teamId: string): Observable<{ managers: TeamManagerSummary[] }> {
    return this.http.get<{ managers: TeamManagerSummary[] }>(`${API_CONFIG.services.team}/${encodeURIComponent(teamId)}/managers`);
  }
  createOffer(managerId: string, teamId: string, duration: number, yearStart: number, renewable: boolean, salary: number): Observable<TeamCareer> {
    return this.http.post<TeamCareer>(`${API_CONFIG.services.manager}/careers/offers`, {
      managerId, teamId, duration, yearStart, renewable, salary
    });
  }
  appointManager(teamId: string, careerId: string, managerId: string): Observable<void> {
    return this.http.put<void>(`${API_CONFIG.services.team}/${encodeURIComponent(teamId)}/careers/${encodeURIComponent(careerId)}/managers/${encodeURIComponent(managerId)}`, null);
  }
  removeManager(teamId: string, managerId: string): Observable<void> {
    return this.http.delete<void>(`${API_CONFIG.services.team}/${encodeURIComponent(teamId)}/managers/${encodeURIComponent(managerId)}`);
  }
}
