import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { Operation, OperationStatus, OperationVerification, Stadium, PageResponse } from "./stadium.models";
import { API_CONFIG } from "../../../shared/config/api.config";
export interface BuilderDetailsResponse { id: number; name: string; nationality: string; expertise: string; yearEstablished: number; price: number; }
@Injectable({ providedIn: "root" })
export class BuilderWorkspaceApi {
  private readonly http = inject(HttpClient);
  private readonly builderUrl = API_CONFIG.services.builder;
  private readonly stadiumUrl = API_CONFIG.services.stadium;
  private readonly trainUrl = API_CONFIG.services.training;
  details(id: number): Observable<BuilderDetailsResponse> { return this.http.get<BuilderDetailsResponse>(`${this.builderUrl}/${id}`); }
  stadiums(page = 0, size = 100): Observable<PageResponse<Stadium>> { return this.http.get<PageResponse<Stadium>>(this.stadiumUrl, { params: new HttpParams().set("page", page).set("size", size) }); }
  createStadium(request: unknown): Observable<Stadium> { return this.http.post<Stadium>(this.stadiumUrl, request); }
  linkedStadiums(builderId: number): Observable<string[]> { return this.http.get<string[]>(`${this.builderUrl}/${builderId}/facilities/stadiums`); }
  linkStadium(builderId: number, stadiumId: string): Observable<string[]> { return this.http.post<string[]>(`${this.builderUrl}/${builderId}/facilities/stadiums/${encodeURIComponent(stadiumId)}`, {}); }
  unlinkStadium(builderId: number, stadiumId: string): Observable<string[]> { return this.http.delete<string[]>(`${this.builderUrl}/${builderId}/facilities/stadiums/${encodeURIComponent(stadiumId)}`); }
  fields(city?: string): Observable<unknown[]> { let params = new HttpParams(); if (city) params = params.set("city", city); return this.http.get<unknown[]>(`${this.trainUrl}/fields`, { params }); }
  createField(request: unknown): Observable<unknown> { return this.http.post(`${this.trainUrl}/fields`, request); }\n  deleteField(fieldId: string): Observable<void> { return this.http.delete<void>(`${this.trainUrl}/fields/${encodeURIComponent(fieldId)}`); }
  linkedFields(builderId: number): Observable<string[]> { return this.http.get<string[]>(`${this.builderUrl}/${builderId}/facilities/fields`); }
  linkField(builderId: number, fieldId: string): Observable<string[]> { return this.http.post<string[]>(`${this.builderUrl}/${builderId}/facilities/fields/${encodeURIComponent(fieldId)}`, {}); }
  unlinkField(builderId: number, fieldId: string): Observable<string[]> { return this.http.delete<string[]>(`${this.builderUrl}/${builderId}/facilities/fields/${encodeURIComponent(fieldId)}`); }
  createOperation(stadiumId: string, request: unknown): Observable<Operation> { return this.http.post<Operation>(`${this.stadiumUrl}/${encodeURIComponent(stadiumId)}/operations`, request); }
  operations(stadiumId: string, status?: OperationStatus): Observable<unknown> { let params = new HttpParams().set("page", 0).set("size", 100); if (status) params = params.set("status", status); return this.http.get(`${this.stadiumUrl}/${encodeURIComponent(stadiumId)}/operations`, { params }); }
  verify(stadiumId: string): Observable<OperationVerification> { return this.http.get<OperationVerification>(`${this.stadiumUrl}/${encodeURIComponent(stadiumId)}/operations/verification`); }
  changeOperationStatus(stadiumId: string, operationId: string, status: OperationStatus): Observable<Operation> { return this.http.patch<Operation>(`${this.stadiumUrl}/${encodeURIComponent(stadiumId)}/operations/${encodeURIComponent(operationId)}/status`, {}, { params: new HttpParams().set("status", status) }); }
}