import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { forkJoin } from "rxjs";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { PlayerWorkspaceApi, PlayerTeam, TeamDetails } from "../../core/player-workspace.api";
@Component({selector:"app-player-team",standalone:true,imports:[CommonModule],templateUrl:"./player-team.component.html",styleUrl:"./player-team.component.css"})
export class PlayerTeamComponent implements OnInit {
 private readonly api=inject(PlayerWorkspaceApi);private readonly route=inject(ActivatedRoute);private readonly identity=inject(ActorIdentityService);
 team:PlayerTeam|null=null;details:TeamDetails|null=null;loading=true;error="";
 ngOnInit():void{this.route.queryParamMap.subscribe(p=>this.load(this.identity.resolve("player",p.get("playerId"))));}
 private load(playerId:string):void{this.loading=true;this.error="";this.api.summary(playerId).subscribe({next:p=>{if(!p.teamId){this.team=null;this.details=null;this.loading=false;return;}forkJoin({team:this.api.team(p.teamId),details:this.api.teamDetails(p.teamId)}).subscribe({next:r=>{this.team=r.team;this.details=r.details;this.loading=false;},error:()=>{this.loading=false;this.error="The current club profile could not be loaded.";}});},error:()=>{this.loading=false;this.error="Your player registration could not be loaded.";}});}
 label(v:string|null|undefined):string{return(v??"Not available").replace(/_/g," ").toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());}
 get stats(){return this.details?.clubStatistics;}
}