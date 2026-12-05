import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { Operation, OperationStatus, OperationVerification, Stadium, StadiumPage } from "./stadium.models";

export interface BuilderDetailsResponse {
  id: number;
  name: string;
  nationality: string;
  expertise: string;
  yearEstablished: number;
  price: number;
  stadiumNames: string[];
  fieldNames: string[];
}

@Injectable({ providedIn: "root" })
export class BuilderWorkspaceApi {
  private readonly http = inject(HttpClient);
  private readonly builderUrl = "http://localhost:8055/builder";
  private readonly stadiumUrl = "http://localhost:8059/stadiums";
  private readonly trainUrl = "http://localhost:8040";

  details(builderId: number): Observable<BuilderDetailsResponse> {
    return this.http.get<BuilderDetailsResponse>(
      `${this.builderUrl}/${builderId}/details`,
    );
  }
  stadiums(page = 0, size = 100): Observable<StadiumPage> {
    const params = new HttpParams().set("page", page).set("size", size);
    return this.http.get<StadiumPage>(this.stadiumUrl, { params });
  }
  createStadium(request: unknown): Observable<Stadium> {
    return this.http.post<Stadium>(this.stadiumUrl, request);
  }
  fields(city?: string): Observable<unknown[]> {
    let params = new HttpParams();
    if (city) params = params.set("city", city);
    return this.http.get<unknown[]>(`${this.trainUrl}/fields`, { params });
  }
  createField(request: unknown): Observable<unknown> {
    return this.http.post(`${this.trainUrl}/fields`, request);
  }
  createOperation(stadiumId: string, request: unknown): Observable<Operation> {
    return this.http.post<Operation>(`${this.stadiumUrl}/${encodeURIComponent(stadiumId)}/operations`, request);
  }
  operations(stadiumId: string, status?: OperationStatus): Observable<unknown> {
    let params = new HttpParams().set("page", 0).set("size", 100);
    if (status) params = params.set("status", status);
    return this.http.get(`${this.stadiumUrl}/${encodeURIComponent(stadiumId)}/operations`, { params });
  }
  verify(stadiumId: string): Observable<OperationVerification> {
    return this.http.get<OperationVerification>(`${this.stadiumUrl}/${encodeURIComponent(stadiumId)}/operations/verification`);
  }
  changeOperationStatus(stadiumId: string, operationId: string, status: OperationStatus): Observable<Operation> {
    const params = new HttpParams().set("status", status);
    return this.http.patch<Operation>(`${this.stadiumUrl}/${encodeURIComponent(stadiumId)}/operations/${encodeURIComponent(operationId)}/status`, {}, { params });
  }
}
