import { Injectable, inject } from "@angular/core";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Observable } from "rxjs";
import { API_CONFIG } from "../../../shared/config/api.config";

export interface PlayerDetailsResponse { id:string; name:string; number:number; age:number; nationality:string; position:string; ability:number|null; situation:string; marketValue:number; height:number; weight:number; status:string; teamName:string; }
export interface PlayerSummary { id:string; teamId:string|null; number:number; name:string; age:number; nationality:string; position:string; ability:number|null; situation:string; marketValue:number; height:number; weight:number; status:string; yearOfBirth:number; }
export interface PlayerTimelineEntry { id:string; kind:string; date:string; time:string; title:string; subtitle:string; status:string; }
export interface PlayerStatisticsResponse { appearances:number; goals:number; assists:number; minutesPlayed:number; averageRating:number; }
export interface PlayerCareerMatch { id:string; date:string; time:string; opponentName:string; tournamentName:string; minutesPlayed:number|null; rating:number|null; goals:number|null; assists:number|null; }
export interface PlayerCareerResponse { playerName:string; teamName:string; statistics:PlayerStatisticsResponse; matches:PlayerCareerMatch[]; }
export interface PlayerTransfer { id:string; teamName:string; transferDate:string; transferFee:number; currency:string; status:string; }
export interface PlayerTeam { id:string; name:string; city:string; ranking:number|null; creationDate:string; color1:string; color2:string; status:string; establishYear:number; budget:number; stadiumId:string|null; playerIds:string[]; contractIds:string[]; managerIds:string[]; careerIds:string[]; transferIds:string[]; }
export interface PlayerParticipation { id:string; playerId:string; teamId:string; refereeId:string; matchId:string; minutesPlayed:number; rating:number; cards:string[]; goals:number; assists:number; predictedRating:number|null; }
export interface PlayerMatch { id:string; date:string; time:string; type:string; tournamentId:string; homeTeamId:string; awayTeamId:string; refereeId:string|null; stadiumId:string|null; round:string|null; matchNumber:number|null; status:string; resultId:string|null; }
export interface PlayerResult { id:string; matchId:string; tournamentId:string; homeTeamId:string; awayTeamId:string; homeGoals:number; awayGoals:number; winnerTeamId:string|null; }
export interface PlayerTraining { id:string; date:string; duration:number; exerciseType:string; teamId:string; fieldId:string; status:string; }
export interface PlayerTournament { id:string; name:string; type:string; format:string; nbrTeams:number; dateStart:string; dateEnd:string; regulations:string; organizerId:number|null; teamIds:string[]; groupIds:string[]; status:string; }
export interface PlayerInjury { id:number; dateOfInjury:string; duration:number; type:string; playerId:string; status:string; cureCost:number|null; cureStartedAt:string|null; }
export interface PlayerPage<T> { content:T[]; totalElements:number; totalPages:number; number:number; size:number; }
export interface PlayerRosterItem {id:string;name:string;number:number;position:string;nationality:string;status:string;situation:string;ability:number|null;}
export interface PlayerRosterResponse {players:PlayerRosterItem[];injuriesByPlayer:Record<string,unknown[]>;totalPlayers:number;injuredPlayers:number;availablePlayers:number;unavailableSources:string[];}
export interface PlayerManagerItem {id?:string;name:string;nationality?:string;status?:string;}
export interface PlayerManagersResponse {managers:PlayerManagerItem[];unavailableSources:string[];}
export interface TeamDetails { team:PlayerTeam; clubStatistics:{players:number;managers:number;contracts:number;transfers:number;careers:number}; matchResults:unknown[]; tournaments:unknown[]; playerPerformances:unknown[]; performanceStatistics:unknown; unavailableSources:string[]; }

@Injectable({providedIn:"root"})
export class PlayerWorkspaceApi {
 private readonly http=inject(HttpClient);
 private readonly playerUrl=API_CONFIG.services.player;
 private readonly matchUrl=API_CONFIG.services.match;
 private readonly injuryUrl=API_CONFIG.services.injury;
 private readonly contractUrl=API_CONFIG.services.contract;
 private readonly teamUrl=API_CONFIG.services.team;
 private readonly trainingUrl=API_CONFIG.services.training;
 private readonly tournamentUrl=API_CONFIG.services.tournament;
 private readonly transfersUrl=API_CONFIG.services.transfers;

 details(id:string):Observable<PlayerDetailsResponse>{return this.http.get<PlayerDetailsResponse>(`${this.playerUrl}/${encodeURIComponent(id)}/details`);}
 summary(id:string):Observable<PlayerSummary>{return this.http.get<PlayerSummary>(`${this.playerUrl}/${encodeURIComponent(id)}/summary`);}
 statistics(id:string):Observable<PlayerStatisticsResponse>{return this.http.get<PlayerStatisticsResponse>(`${this.playerUrl}/${encodeURIComponent(id)}/statistics`);}
 career(id:string):Observable<PlayerCareerResponse>{return this.http.get<PlayerCareerResponse>(`${this.playerUrl}/${encodeURIComponent(id)}/career`);}
 calendar(id:string):Observable<PlayerTimelineEntry[]>{return this.http.get<PlayerTimelineEntry[]>(`${this.playerUrl}/${encodeURIComponent(id)}/calendar`);}
 contracts(id:string):Observable<any[]>{return this.http.get<any[]>(`${this.contractUrl}/players/${encodeURIComponent(id)}`);}
 signContract(playerId:string,contractId:string):Observable<any>{return this.http.patch(`${this.contractUrl}/${encodeURIComponent(contractId)}/players/${encodeURIComponent(playerId)}/sign`,{});}
 team(teamId:string):Observable<PlayerTeam>{return this.http.get<PlayerTeam>(`${this.teamUrl}/${encodeURIComponent(teamId)}`);}
 teamDetails(teamId:string):Observable<TeamDetails>{return this.http.get<TeamDetails>(`${this.teamUrl}/${encodeURIComponent(teamId)}/details`);}
 teamRoster(teamId:string):Observable<PlayerRosterResponse>{return this.http.get<PlayerRosterResponse>(`${this.teamUrl}/${encodeURIComponent(teamId)}/roster`);}
 teamManagers(teamId:string):Observable<PlayerManagersResponse>{return this.http.get<PlayerManagersResponse>(`${this.teamUrl}/${encodeURIComponent(teamId)}/managers`);}
 teams():Observable<PlayerPage<PlayerTeam>>{return this.http.get<PlayerPage<PlayerTeam>>(this.teamUrl,{params:new HttpParams().set("page","0").set("size","100").set("sort","name,asc")});}
 transfers(playerId:string):Observable<PlayerTransfer[]>{return this.http.get<PlayerTransfer[]>(`${this.transfersUrl}/players/${encodeURIComponent(playerId)}`);}
 decideTransfer(transferId:string,playerId:string,accepted:boolean):Observable<unknown>{return this.http.patch(`${this.transfersUrl}/${encodeURIComponent(transferId)}/player-decision`,{playerId,accepted});}
 cancelTransfer(transferId:string,playerId:string):Observable<void>{return this.http.patch<void>(`${this.transfersUrl}/${encodeURIComponent(transferId)}/player-cancel`,null,{params:new HttpParams().set("playerId",playerId)});}
 participations(id:string):Observable<PlayerParticipation[]>{return this.http.get<PlayerParticipation[]>(`${this.matchUrl}/participations/player/${encodeURIComponent(id)}`);}
 matches(teamId:string):Observable<PlayerMatch[]>{return this.http.get<PlayerMatch[]>(`${this.matchUrl}/matches/team/${encodeURIComponent(teamId)}`);}
 teamResults(teamId:string):Observable<PlayerResult[]>{return this.http.get<PlayerResult[]>(`${this.matchUrl}/results/team/${encodeURIComponent(teamId)}`);}
 tournamentMatches(tournamentId:string):Observable<PlayerMatch[]>{return this.http.get<PlayerMatch[]>(`${this.matchUrl}/matches/tournament/${encodeURIComponent(tournamentId)}`);}
 tournamentResults(tournamentId:string):Observable<PlayerResult[]>{return this.http.get<PlayerResult[]>(`${this.matchUrl}/results/tournament/${encodeURIComponent(tournamentId)}`);}
 injuries(id:string):Observable<PlayerInjury[]>{return this.http.get<PlayerInjury[]>(this.injuryUrl,{params:new HttpParams().set("playerId",id)});}
 trainings(teamId:string):Observable<PlayerTraining[]>{return this.http.get<PlayerTraining[]>(`${this.trainingUrl}/trainings/teams/${encodeURIComponent(teamId)}`);}
 tournaments():Observable<PlayerTournament[]>{return this.http.get<PlayerTournament[]>(this.tournamentUrl);}
 tournament(id:string):Observable<PlayerTournament>{return this.http.get<PlayerTournament>(`${this.tournamentUrl}/${encodeURIComponent(id)}`);}
 standings(id:string):Observable<Array<{id:string;points:number;ranking:number;goalsFor:number;goalsAgainst:number;wins:number;draws:number;losses:number;groupId:string;teamId:string}>>{return this.http.get<any[]>(`${this.tournamentUrl}/${encodeURIComponent(id)}/standings`);}
}