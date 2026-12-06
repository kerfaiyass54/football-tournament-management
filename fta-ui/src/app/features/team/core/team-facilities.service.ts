import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { API_CONFIG } from "../../../shared/config/api.config";

export interface TeamStadium { id: string; name: string; city: string; capacity: number; builderId?: string; teamId?: string; }
export interface StadiumOperation {
  id: string; stadiumId: string; name: string; description?: string; type: string;
  startTime: string; endTime: string; status: "PLANNED" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
}
export interface OperationVerification {
  stadiumId: string; totalOperations: number; planned: number; inProgress: number;
  completed: number; cancelled: number; overlappingOperationIds: string[]; ready: boolean; message: string;
}
export interface TeamStatistics { stadiumId: string | null; }
export interface TeamPage<T> { content: T[]; totalElements: number; totalPages: number; }

@Injectable({ providedIn: "root" })
export class TeamFacilitiesService {
  private readonly http = inject(HttpClient);
  getStatistics(teamId: string): Observable<TeamStatistics> {
    return this.http.get<TeamStatistics>(`${API_CONFIG.services.team}/${encodeURIComponent(teamId)}/statistics`);
  }
  getStadium(stadiumId: string): Observable<TeamStadium> {
    return this.http.get<TeamStadium>(`${API_CONFIG.services.stadium}/${encodeURIComponent(stadiumId)}`);
  }
  getOperations(stadiumId: string, page = 0): Observable<TeamPage<StadiumOperation>> {
    return this.http.get<TeamPage<StadiumOperation>>(`${API_CONFIG.services.stadium}/${encodeURIComponent(stadiumId)}/operations`, {
      params: new HttpParams().set("page", page).set("size", 50)
    });
  }
  verify(stadiumId: string): Observable<OperationVerification> {
    return this.http.get<OperationVerification>(`${API_CONFIG.services.stadium}/${encodeURIComponent(stadiumId)}/operations/verification`);
  }
  createOperation(stadiumId: string, request: { name: string; description: string; type: string; startTime: string; endTime: string }): Observable<StadiumOperation> {
    return this.http.post<StadiumOperation>(`${API_CONFIG.services.stadium}/${encodeURIComponent(stadiumId)}/operations`, request);
  }
  changeStatus(stadiumId: string, operationId: string, status: string): Observable<StadiumOperation> {
    return this.http.patch<StadiumOperation>(
      `${API_CONFIG.services.stadium}/${encodeURIComponent(stadiumId)}/operations/${encodeURIComponent(operationId)}/status`,
      null, { params: new HttpParams().set("status", status) }
    );
  }
}
