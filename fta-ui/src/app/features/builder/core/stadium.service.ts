import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { Operation, OperationRequest, OperationStatus, OperationVerification, PageResponse, Stadium, StadiumRequest } from "./stadium.models";
import { API_CONFIG } from "../../../shared/config/api.config";

@Injectable({ providedIn: "root" })
export class StadiumService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = API_CONFIG.services.stadium;

  getStadiums(page = 0, size = 100, city = ""): Observable<PageResponse<Stadium>> {
    let params = new HttpParams().set("page", page).set("size", size);
    if (city.trim()) params = params.set("city", city.trim());
    return this.http.get<PageResponse<Stadium>>(this.baseUrl, { params });
  }

  createStadium(request: StadiumRequest): Observable<Stadium> {
    return this.http.post<Stadium>(this.baseUrl, request);
  }

  updateStadium(id: string, request: StadiumRequest): Observable<Stadium> {
    return this.http.put<Stadium>(`${this.baseUrl}/${encodeURIComponent(id)}`, request);
  }

  deleteStadium(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${encodeURIComponent(id)}`);
  }

  getOperations(stadiumId: string, status?: OperationStatus, page = 0, size = 100): Observable<PageResponse<Operation>> {
    let params = new HttpParams().set("page", page).set("size", size);
    if (status) params = params.set("status", status);
    return this.http.get<PageResponse<Operation>>(`${this.baseUrl}/${encodeURIComponent(stadiumId)}/operations`, { params });
  }

  createOperation(stadiumId: string, request: OperationRequest): Observable<Operation> {
    return this.http.post<Operation>(`${this.baseUrl}/${encodeURIComponent(stadiumId)}/operations`, request);
  }

  changeOperationStatus(stadiumId: string, operationId: string, status: OperationStatus): Observable<Operation> {
    const params = new HttpParams().set("status", status);
    return this.http.patch<Operation>(
      `${this.baseUrl}/${encodeURIComponent(stadiumId)}/operations/${encodeURIComponent(operationId)}/status`,
      null,
      { params },
    );
  }

  verifyOperations(stadiumId: string): Observable<OperationVerification> {
    return this.http.get<OperationVerification>(
      `${this.baseUrl}/${encodeURIComponent(stadiumId)}/operations/verification`,
    );
  }
}
