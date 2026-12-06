import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { API_CONFIG } from "../../../shared/config/api.config";
import { SERVICE_BASE_URLS } from "../../../../environments/service-urls";

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
}
export interface AdminLocation {
  id: string;
  city: string;
  street: string;
  number: number;
}
export interface PlayerRecord {
  id: string; name: string; teamId?: string; number: number; age: number;
  nationality: string; position: string; ability?: number; situation?: string;
  marketValue: number; status: string; yearOfBirth?: number;
}
export interface TeamCreationRequest { name: string; city: string; establishYear: number; color1: string; color2: string; budget: number; }
export interface TeamRankingRecord { name: string; establishYear: number; rank: number; }
export interface TeamRecord {
  id: string; name: string; city: string; ranking?: number; status: string;
  establishYear?: number; budget?: number; stadiumId?: string; playerIds?: string[];
  managerIds?: string[];
}
export interface ManagerCreationRequest { name: string; yearOfBirth: number; nationality: string; }
export interface PlayerUpsertRequest { name: string; age: number; nationality: string; position: string; number: number; ability: number; situation: string; marketValue: number; height: number; weight: number; status: string; yearOfBirth: number; teamId?: string; }
export interface RefereeUpsertRequest { name: string; nationality: string; organizerId: number; }
export interface BuilderUpsertRequest { name: string; nationality: string; expertise: string; yearEstablished: number; price: number; }
export interface SupporterUpsertRequest { name: string; age: number; nationality: string; locationId?: string; }
export interface ManagerRecord {
  id: string; name: string; yearOfBirth: number; status: string; nationality: string;
}
export interface RefereeRecord {
  id: number; name: string; nationality: string; organizerId: number;
}
export interface OrganizerRecord { id: number; name: string; }
export interface SupporterRecord {
  id: string; name: string; age: number; nationality: string; locationId?: string;
}
export interface BuilderRecord {
  id: number; name: string; nationality: string; expertise: string;
  yearEstablished: number; price: number;
}

@Injectable({ providedIn: "root" })
export class AdminWorkspaceApi {
  private readonly http = inject(HttpClient);

  // The Admin actor is an API consumer, not a domain service. Each registry
  // is owned by the microservice that owns that entity.
  private readonly playersUrl = API_CONFIG.services.player;
  private readonly teamsUrl = API_CONFIG.services.team;
  private readonly managersUrl = API_CONFIG.services.manager;
  private readonly refereesUrl = API_CONFIG.services.referee;
  private readonly organizersUrl = API_CONFIG.services.organizer;
  private readonly buildersUrl = API_CONFIG.services.builder;
  private readonly supporterServiceUrl = SERVICE_BASE_URLS.supporter;

  players(page = 0, size = 20): Observable<PageResponse<PlayerRecord>> {
    return this.http.get<PageResponse<PlayerRecord>>(`${this.playersUrl}/`, { params: new HttpParams().set("page", page).set("size", size) });
  }
  getPlayer(id: string): Observable<PlayerRecord> { return this.http.get<PlayerRecord>(`${this.playersUrl}/${encodeURIComponent(id)}`); }
  createPlayer(request: PlayerUpsertRequest): Observable<PlayerRecord> { return this.http.post<PlayerRecord>(`${this.playersUrl}/`, request); }
  updatePlayer(id: string, request: PlayerUpsertRequest): Observable<PlayerRecord> { return this.http.put<PlayerRecord>(`${this.playersUrl}/${encodeURIComponent(id)}`, request); }
  deletePlayer(id: string): Observable<void> { return this.http.delete<void>(`${this.playersUrl}/${encodeURIComponent(id)}`); }
  highestPlayerMarketValue(): Observable<number> { return this.http.get<number>(`${this.playersUrl}/highest`); }

  teams(page = 0, size = 20): Observable<PageResponse<TeamRecord>> {
    return this.http.get<PageResponse<TeamRecord>>(this.teamsUrl, { params: new HttpParams().set("page", page).set("size", size) });
  }
  getTeam(id: string): Observable<TeamRecord> { return this.http.get<TeamRecord>(`${this.teamsUrl}/${encodeURIComponent(id)}`); }
  teamRankings(page = 0, size = 5): Observable<PageResponse<TeamRankingRecord>> { return this.http.get<PageResponse<TeamRankingRecord>>(`${this.teamsUrl}/ranking`, { params: new HttpParams().set("page", page).set("size", size) }); }
  createTeam(request: TeamCreationRequest): Observable<TeamRecord> { return this.http.post<TeamRecord>(this.teamsUrl, request); }
  updateTeam(id: string, request: TeamCreationRequest): Observable<TeamRecord> { return this.http.put<TeamRecord>(`${this.teamsUrl}/${encodeURIComponent(id)}`, request); }
  deleteTeam(id: string): Observable<void> { return this.http.delete<void>(`${this.teamsUrl}/${encodeURIComponent(id)}`); }

  managers(page = 0, size = 20): Observable<PageResponse<ManagerRecord>> {
    return this.http.get<PageResponse<ManagerRecord>>(`${this.managersUrl}/`, { params: new HttpParams().set("page", page).set("size", size) });
  }
  getManager(id: string): Observable<ManagerRecord> { return this.http.get<ManagerRecord>(`${this.managersUrl}/${encodeURIComponent(id)}`); }
  createManager(request: ManagerCreationRequest): Observable<ManagerRecord> { return this.http.post<ManagerRecord>(`${this.managersUrl}/`, request); }
  updateManager(id: string, request: ManagerCreationRequest): Observable<ManagerRecord> { return this.http.put<ManagerRecord>(`${this.managersUrl}/${encodeURIComponent(id)}`, request); }
  deleteManager(id: string): Observable<void> { return this.http.delete<void>(`${this.managersUrl}/${encodeURIComponent(id)}`); }
  managerCountByStatus(status: string): Observable<number> { return this.http.get<number>(`${this.managersUrl}/stats`, { params: new HttpParams().set("managerStatus", status) }); }

  referees(page = 0, size = 20): Observable<PageResponse<RefereeRecord>> {
    return this.http.get<PageResponse<RefereeRecord>>(this.refereesUrl, { params: new HttpParams().set("page", page).set("size", size) });
  }
  getReferee(id: number): Observable<RefereeRecord> { return this.http.get<RefereeRecord>(`${this.refereesUrl}/${id}`); }
  createReferee(request: RefereeUpsertRequest): Observable<RefereeRecord> { return this.http.post<RefereeRecord>(`${this.refereesUrl}/`, request); }
  updateReferee(id: number, request: RefereeUpsertRequest): Observable<RefereeRecord> { return this.http.put<RefereeRecord>(`${this.refereesUrl}/${id}`, request); }
  deleteReferee(id: number): Observable<void> { return this.http.delete<void>(`${this.refereesUrl}/${id}`); }

  organizers(page = 0, size = 20): Observable<PageResponse<OrganizerRecord>> {
    return this.http.get<PageResponse<OrganizerRecord>>(`${this.organizersUrl}/`, { params: new HttpParams().set("page", page).set("size", size) });
  }
  getOrganizer(id: number): Observable<OrganizerRecord> { return this.http.get<OrganizerRecord>(`${this.organizersUrl}/${id}`); }
  createOrganizer(name: string): Observable<unknown> { return this.http.post(this.organizersUrl, null, { params: new HttpParams().set("name", name) }); }
  updateOrganizer(id: number, name: string): Observable<void> { return this.http.put<void>(`${this.organizersUrl}/${id}`, { name }); }
  deleteOrganizer(id: number): Observable<void> { return this.http.delete<void>(`${this.organizersUrl}/${id}`); }

  supporters(page = 0, size = 20): Observable<PageResponse<SupporterRecord>> {
    return this.http.get<PageResponse<SupporterRecord>>(`${this.supporterServiceUrl}/page`, { params: new HttpParams().set("page", page).set("size", size) });
  }
  getSupporter(id: string): Observable<SupporterRecord> { return this.http.get<SupporterRecord>(`${this.supporterServiceUrl}/supporter/${encodeURIComponent(id)}`); }
  createSupporter(request: SupporterUpsertRequest): Observable<SupporterRecord> { return this.http.post<SupporterRecord>(`${this.supporterServiceUrl}/supporter`, request); }
  updateSupporter(id: string, request: SupporterUpsertRequest): Observable<SupporterRecord> { return this.http.put<SupporterRecord>(`${this.supporterServiceUrl}/supporter/${encodeURIComponent(id)}`, request); }
  deleteSupporter(id: string): Observable<void> { return this.http.delete<void>(`${this.supporterServiceUrl}/supporter/${encodeURIComponent(id)}`); }

  builders(page = 0, size = 20): Observable<PageResponse<BuilderRecord>> {
    return this.http.get<PageResponse<BuilderRecord>>(`${this.buildersUrl}/`, { params: new HttpParams().set("page", page).set("size", size) });
  }
  getBuilder(id: number): Observable<BuilderRecord> { return this.http.get<BuilderRecord>(`${this.buildersUrl}/${id}`); }
  createBuilder(request: BuilderUpsertRequest): Observable<BuilderRecord> { return this.http.post<BuilderRecord>(`${this.buildersUrl}/`, request); }
  updateBuilder(id: number, request: BuilderUpsertRequest): Observable<BuilderRecord> { return this.http.put<BuilderRecord>(`${this.buildersUrl}/${id}`, request); }
  deleteBuilder(id: number): Observable<void> { return this.http.delete<void>(`${this.buildersUrl}/${id}`); }
  builderExpertiseStats(expertise: string): Observable<{ expertise: string; numberOfBuilders: number }> { return this.http.get<{ expertise: string; numberOfBuilders: number }>(`${this.buildersUrl}/stats`, { params: new HttpParams().set("expertise", expertise) }); }
  builderAgeRange(): Observable<{ minYear: number; maxYear: number }> { return this.http.get<{ minYear: number; maxYear: number }>(`${this.buildersUrl}/aged`); }
  mostCommonBuilderNationality(): Observable<string> { return this.http.get(`${this.buildersUrl}/nations`, { responseType: "text" }); }

  locations(): Observable<AdminLocation[]> { return this.http.get<AdminLocation[]>(`${this.supporterServiceUrl}/location`); }
  locationsPage(page = 0, size = 20): Observable<PageResponse<AdminLocation>> { return this.http.get<PageResponse<AdminLocation>>(`${this.supporterServiceUrl}/location/page`, { params: new HttpParams().set("page", page).set("size", size) }); }
  locationSupporterCount(id: string): Observable<number> { return this.http.get<number>(`${this.supporterServiceUrl}/location/${encodeURIComponent(id)}/supporters/count`); }
  createLocation(request: Omit<AdminLocation, "id">): Observable<AdminLocation> { return this.http.post<AdminLocation>(`${this.supporterServiceUrl}/location`, request); }
  updateLocation(id: string, request: Omit<AdminLocation, "id">): Observable<AdminLocation> { return this.http.put<AdminLocation>(`${this.supporterServiceUrl}/location/${encodeURIComponent(id)}`, request); }
  deleteLocation(id: string): Observable<void> { return this.http.delete<void>(`${this.supporterServiceUrl}/location/${encodeURIComponent(id)}`); }
}
