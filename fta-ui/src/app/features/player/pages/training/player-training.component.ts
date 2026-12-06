import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { PlayerTraining, PlayerWorkspaceApi } from "../../core/player-workspace.api";
@Component({selector:"app-player-training",standalone:true,imports:[CommonModule,FormsModule],templateUrl:"./player-training.component.html",styleUrl:"./player-training.component.css"})
export class PlayerTrainingComponent implements OnInit {
 private readonly api=inject(PlayerWorkspaceApi);private readonly route=inject(ActivatedRoute);private readonly identity=inject(ActorIdentityService);
 sessions:PlayerTraining[]=[];loading=true;error="";filter="ALL";
 ngOnInit():void{this.route.queryParamMap.subscribe(p=>this.load(this.identity.resolve("player",p.get("playerId"))));}
 private load(id:string):void{this.loading=true;this.error="";this.api.summary(id).subscribe({next:p=>{if(!p.teamId){this.sessions=[];this.loading=false;return;}this.api.trainings(p.teamId).subscribe({next:rows=>{this.sessions=[...(rows??[])].sort((a,b)=>b.date.localeCompare(a.date));this.loading=false;},error:()=>{this.loading=false;this.error="Team training sessions could not be loaded.";}});},error:()=>{this.loading=false;this.error="Your player registration could not be loaded.";}});}
 get filtered():PlayerTraining[]{return this.sessions.filter(s=>this.filter==="ALL"||s.status===this.filter);}
 get completed():number{return this.sessions.filter(s=>s.status==="COMPLETED").length;}
 get upcoming():number{return this.sessions.filter(s=>s.status==="SCHEDULED"&&s.date>=new Date().toISOString().slice(0,10)).length;}
 get totalMinutes():number{return this.sessions.reduce((sum,s)=>sum+(s.duration??0),0);}
 label(v:string):string{return(v??"").replace(/_/g," ").toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());}
}