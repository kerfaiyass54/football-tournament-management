import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { PlayerInjury, PlayerWorkspaceApi } from "../../core/player-workspace.api";
@Component({selector:"app-player-injuries-live",standalone:true,imports:[CommonModule],templateUrl:"./player-injuries-live.component.html",styleUrl:"./player-injuries-live.component.css"})
export class PlayerInjuriesLiveComponent implements OnInit {
 private readonly api=inject(PlayerWorkspaceApi);private readonly route=inject(ActivatedRoute);private readonly identity=inject(ActorIdentityService);
 injuries:PlayerInjury[]=[];loading=true;error="";
 ngOnInit():void{this.route.queryParamMap.subscribe(p=>{const id=this.identity.resolve("player",p.get("playerId"));this.loading=true;this.error="";this.api.injuries(id).subscribe({next:r=>{this.injuries=[...(r??[])].sort((a,b)=>b.dateOfInjury.localeCompare(a.dateOfInjury));this.loading=false;},error:()=>{this.loading=false;this.error="Medical records could not be loaded.";}});});}
 get totalDays():number{return this.injuries.reduce((sum,i)=>sum+(i.duration??0),0);}
 get active():number{return this.injuries.filter(i=>i.status!=="FINISHED").length;}
 label(v:string):string{return(v??"").replace(/_/g," ").toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());}
}