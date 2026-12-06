import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { forkJoin, of } from "rxjs";
import { catchError } from "rxjs/operators";
import { ActorIdentityService } from "../../../shared/services/actor-identity.service";
import { RefereeMatchDetails, RefereeWorkspaceApi } from "../core/referee-workspace.api";

interface ParticipationView {
  playerName: string; teamName: string; matchName: string; tournamentName: string;
  minutesPlayed: number; rating: number | null; goals: number; assists: number; cards: string[];
}

@Component({ selector:"app-referee-participations-page", standalone:true, imports:[CommonModule], templateUrl:"./participations-page.html", styleUrl:"./participations-page.css" })
export class RefereeParticipationsPage implements OnInit {
  private readonly api=inject(RefereeWorkspaceApi);
  private readonly route=inject(ActivatedRoute);
  private readonly identity=inject(ActorIdentityService);
  refereeId="";
  rows:ParticipationView[]=[];
  loading=false;
  error="";
  get uniquePlayers():number{return new Set(this.rows.map(row=>row.playerName)).size;}\n  get goalCount():number{return this.rows.reduce((sum,row)=>sum+row.goals,0);}\n  get averageRating():string{const values=this.rows.map(row=>row.rating).filter((value):value is number=>value!==null);return values.length?(values.reduce((sum,value)=>sum+value,0)/values.length).toFixed(2):"—";}\n  ngOnInit():void{
    this.refereeId=this.identity.resolve("referee",this.route.snapshot.queryParamMap.get("refereeId"))??"";
    if(!this.refereeId){this.error="Open participations from your referee workspace.";return;}
    this.load();
  }
  load():void{
    this.loading=true;this.error="";
    this.api.assignedMatches(this.refereeId).subscribe({
      next:matches=>{
        if(!matches?.length){this.rows=[];this.loading=false;return;}
        forkJoin(matches.map(match=>this.api.participations(match.id).pipe(catchError(()=>of([] as any[]))))).subscribe({
          next:groups=>{
            this.rows=groups.flatMap((items,index)=>{
              const match=matches[index];
              const players=[...(match.homePlayers??[]).map(p=>({...p,teamName:match.homeTeamName})),...(match.awayPlayers??[]).map(p=>({...p,teamName:match.awayTeamName}))];
              return (items??[]).map((item:any)=>{
                const player=players.find(p=>p.id===item.playerId);
                return {playerName:player?.name??"Player record unavailable",teamName:player?.teamName??"Team",matchName:`${match.homeTeamName} vs ${match.awayTeamName}`,tournamentName:match.tournamentName,minutesPlayed:item.minutesPlayed??0,rating:item.rating??null,goals:item.goals??0,assists:item.assists??0,cards:item.cards??[]};
              });
            }).sort((a,b)=>a.playerName.localeCompare(b.playerName));
            this.loading=false;
          },
          error:()=>{this.loading=false;this.error="Participation records could not be aggregated.";}
        });
      },
      error:()=>{this.loading=false;this.error="Assigned referee matches could not be loaded.";}
    });
  }
}