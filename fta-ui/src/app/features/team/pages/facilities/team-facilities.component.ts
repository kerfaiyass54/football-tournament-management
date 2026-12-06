import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { forkJoin } from "rxjs";
import { TeamFacilitiesService, TeamStadium, StadiumOperation, OperationVerification } from "../../core/team-facilities.service";
import { TeamRosterService } from "../../core/team-roster.service";

@Component({selector:"app-team-facilities",standalone:true,imports:[CommonModule,FormsModule],templateUrl:"./team-facilities.component.html",styleUrl:"./team-facilities.component.css"})
export class TeamFacilitiesComponent implements OnInit {
 private readonly api=inject(TeamFacilitiesService);private readonly teamsApi=inject(TeamRosterService);private readonly route=inject(ActivatedRoute);
 teams:Array<{id:string;name:string;city:string}>=[];teamId="";stadium:TeamStadium|null=null;operations:StadiumOperation[]=[];verification:OperationVerification|null=null;
 loading=true;saving=false;error="";formOpen=false;draft={name:"",description:"",type:"TURF_MAINTENANCE",startTime:"",endTime:""};
 readonly operationTypes=["FOUNDATION_INSPECTION","STRUCTURAL_REPAIR","TURF_MAINTENANCE","SURFACE_REPLACEMENT","DRAINAGE_MAINTENANCE","FLOODLIGHT_INSTALLATION","ELECTRICAL_MAINTENANCE","SAFETY_AUDIT","FIRE_SAFETY_INSPECTION","ENERGY_EFFICIENCY_AUDIT"];
 ngOnInit():void{this.teamsApi.getTeams().subscribe({next:p=>{this.teams=p.content??[];const id=this.route.snapshot.paramMap.get("id");this.teamId=id&&this.teams.some(t=>t.id===id)?id:(this.teams[0]?.id??"");if(this.teamId)this.load();else{this.loading=false;this.error="No teams are available.";}},error:()=>{this.loading=false;this.error="Unable to load teams.";}});}
 selectTeam(id:string):void{this.teamId=id;this.load();}
 load():void{if(!this.teamId)return;this.loading=true;this.error="";this.api.getStatistics(this.teamId).subscribe({next:s=>{if(!s.stadiumId){this.stadium=null;this.operations=[];this.verification=null;this.loading=false;return;}forkJoin({stadium:this.api.getStadium(s.stadiumId),operations:this.api.getOperations(s.stadiumId),verification:this.api.verify(s.stadiumId)}).subscribe({next:r=>{this.stadium=r.stadium;this.operations=r.operations.content??[];this.verification=r.verification;this.loading=false;},error:()=>{this.loading=false;this.error="Assigned stadium operations could not be loaded.";}});},error:()=>{this.loading=false;this.error="Unable to resolve the team's assigned stadium.";}});}
 create():void{if(!this.stadium||!this.draft.name.trim()||!this.draft.startTime||!this.draft.endTime||this.saving)return;const start=new Date(this.draft.startTime),end=new Date(this.draft.endTime);if(end<=start){this.error="The operation end must be after its start.";return;}this.saving=true;this.api.createOperation(this.stadium.id,{...this.draft,startTime:start.toISOString(),endTime:end.toISOString()}).subscribe({next:()=>{this.saving=false;this.formOpen=false;this.draft={name:"",description:"",type:"TURF_MAINTENANCE",startTime:"",endTime:""};this.load();},error:()=>{this.saving=false;this.error="Operation could not be created. Check for overlapping work or invalid dates.";}});}
 cancel(op:StadiumOperation):void{if(!this.stadium||op.status!=="PLANNED")return;this.api.changeStatus(this.stadium.id,op.id,"CANCELLED").subscribe({next:()=>this.load(),error:()=>this.error="This operation cannot be cancelled in its current state."});}
 start(op:StadiumOperation):void{if(!this.stadium||op.status!=="PLANNED")return;this.api.changeStatus(this.stadium.id,op.id,"IN_PROGRESS").subscribe({next:()=>this.load(),error:()=>this.error="This operation cannot start. Resolve any schedule conflict first."});}
 label(v:string):string{return(v??"").replace(/_/g," ").toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());}
}
