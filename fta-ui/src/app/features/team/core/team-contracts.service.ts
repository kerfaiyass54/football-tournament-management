import { Injectable, inject } from "@angular/core";
import { HttpClient } from "@angular/common/http";
import { Observable } from "rxjs";
import { API_CONFIG } from "../../../shared/config/api.config";
export interface TeamContract { id:string; playerId:string; teamId?:string; durationByMonth:number; yearStart:number; renewable:boolean; contractType:string; contractStatus:string; price:number; salary:number; }
export interface TeamPlayerOption { id:string; name:string; position:string; nationality:string; }
export interface TeamPage<T> { content:T[]; totalElements:number; totalPages:number; }
@Injectable({providedIn:"root"})
export class TeamContractsService {
 private readonly http=inject(HttpClient);
 getPlayers(teamId:string):Observable<TeamPage<TeamPlayerOption>> { return this.http.get<TeamPage<TeamPlayerOption>>(`${API_CONFIG.services.player}/team/${encodeURIComponent(teamId)}?page=0&size=100&sort=name,asc`); }
 getContracts(playerId:string):Observable<TeamContract[]> { return this.http.get<TeamContract[]>(`${API_CONFIG.services.contract}/players/${encodeURIComponent(playerId)}`); }
 renew(playerId:string,contractId:string,durationByMonth:number,yearStart:number):Observable<TeamContract> { return this.http.patch<TeamContract>(`${API_CONFIG.services.player}/${encodeURIComponent(playerId)}/contracts/${encodeURIComponent(contractId)}/renew`,{durationByMonth,yearStart}); }
}