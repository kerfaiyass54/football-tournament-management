import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { forkJoin } from "rxjs";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { PlayerMatch, PlayerParticipation, PlayerResult, PlayerWorkspaceApi } from "../../core/player-workspace.api";
interface MatchView { match:PlayerMatch; opponent:string; score:string; outcome:string; participation:PlayerParticipation|null; }
@Component({selector:"app-player-matches",standalone:true,imports:[CommonModule,FormsModule],templateUrl:"./player-matches.component.html",styleUrl:"./player-matches.component.css"})
export class PlayerMatchesComponent implements OnInit {
 private readonly api=inject(PlayerWorkspaceApi);private readonly route=inject(ActivatedRoute);private readonly identity=inject(ActorIdentityService);
 rows:MatchView[]=[];loading=true;error="";filter="ALL";playerId="";
 ngOnInit():void{this.route.queryParamMap.subscribe(p=>this.load(this.identity.resolve("player",p.get("playerId"))));}
 private load(id:string):void{this.playerId=id;this.loading=true;this.error="";this.api.summary(id).subscribe({next:player=>{if(!player.teamId){this.loading=false;this.rows=[];return;}forkJoin({matches:this.api.matches(player.teamId),results:this.api.teamResults(player.teamId),participations:this.api.participations(id),teams:this.api.teams()}).subscribe({next:r=>{const names=new Map<string,string>((r.teams.content??[]).map(t=>[t.id,t.name] as [string,string]));const results=new Map<string,PlayerResult>(r.results.map(x=>[x.matchId,x] as [string,PlayerResult]));const participation=new Map<string,PlayerParticipation>(r.participations.map(x=>[x.matchId,x] as [string,PlayerParticipation]));this.rows=r.matches.map(match=>{const ownIsHome=match.homeTeamId===player.teamId;const opponentId=ownIsHome?match.awayTeamId:match.homeTeamId;const result=results.get(match.id);const part=participation.get(match.id)??null;let score="—";let outcome="Pending";if(result){score=ownIsHome?result.homeGoals+" – "+result.awayGoals:result.awayGoals+" – "+result.homeGoals;outcome=result.winnerTeamId==null?"Draw":result.winnerTeamId===player.teamId?"Win":"Loss";}return{match,opponent:names.get(opponentId)??"Opponent unavailable",score,outcome,participation:part};}).sort((a,b)=>b.match.date.localeCompare(a.match.date));this.loading=false;},error:()=>{this.loading=false;this.error="Matches or participation records could not be loaded.";}});},error:()=>{this.loading=false;this.error="Your player registration could not be loaded.";}});}
 get filtered():MatchView[]{return this.rows.filter(row=>this.filter==="ALL"||row.match.status===this.filter);}
 label(v:string):string{return(v??"").replace(/_/g," ").toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());}
}