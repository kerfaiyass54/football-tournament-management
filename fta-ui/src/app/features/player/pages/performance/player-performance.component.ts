import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { forkJoin } from "rxjs";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { PlayerCareerResponse, PlayerStatisticsResponse, PlayerWorkspaceApi } from "../../core/player-workspace.api";
@Component({selector:"app-player-performance",standalone:true,imports:[CommonModule],templateUrl:"./player-performance.component.html",styleUrl:"./player-performance.component.css"})
export class PlayerPerformanceComponent implements OnInit {
 private readonly api=inject(PlayerWorkspaceApi);private readonly route=inject(ActivatedRoute);private readonly identity=inject(ActorIdentityService);
 stats:PlayerStatisticsResponse|null=null;career:PlayerCareerResponse|null=null;loading=true;error="";
 ngOnInit():void{this.route.queryParamMap.subscribe(p=>this.load(this.identity.resolve("player",p.get("playerId"))));}
 private load(id:string):void{this.loading=true;this.error="";forkJoin({stats:this.api.statistics(id),career:this.api.career(id)}).subscribe({next:r=>{this.stats=r.stats;this.career=r.career;this.loading=false;},error:()=>{this.loading=false;this.error="Performance statistics could not be loaded from the Player service.";}});}
 get recent(){return (this.career?.matches??[]).slice(0,8);}
 ratingWidth(value:number|null):number{return Math.max(0,Math.min(100,(value??0)*10));}
}