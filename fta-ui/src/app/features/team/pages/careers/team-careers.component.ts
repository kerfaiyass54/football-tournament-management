import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { forkJoin, of } from "rxjs";
import { switchMap } from "rxjs/operators";
import { TeamCareersService, TeamCareer, ManagerCandidate, TeamManagerSummary } from "../../core/team-careers.service";
import { TeamRosterService } from "../../core/team-roster.service";
@Component({selector:"app-team-careers",standalone:true,imports:[CommonModule,FormsModule],templateUrl:"./team-careers.component.html",styleUrl:"./team-careers.component.css"})
export class TeamCareersComponent implements OnInit {
 private readonly api=inject(TeamCareersService); private readonly teamsApi=inject(TeamRosterService); private readonly route=inject(ActivatedRoute);
 teams:Array<{id:string;name:string;city:string}>=[]; teamId=""; careers:TeamCareer[]=[]; managers:ManagerCandidate[]=[]; managerDirectory:ManagerCandidate[]=[]; currentManagers:TeamManagerSummary[]=[];
 loading=true; saving=false; error=""; selectedManagerId=""; duration=12; yearStart=new Date().getFullYear(); salary=1; renewable=true;
 ngOnInit():void{this.teamsApi.getTeams().subscribe({next:p=>{this.teams=p.content??[];const id=this.route.snapshot.paramMap.get("id");this.teamId=id&&this.teams.some(t=>t.id===id)?id:(this.teams[0]?.id??"");if(this.teamId)this.load();else{this.loading=false;this.error="No teams are available."; }},error:()=>{this.loading=false;this.error="Unable to load teams.";}});}
 selectTeam(id:string):void{this.teamId=id;this.load();}
 load():void{if(!this.teamId)return;this.loading=true;this.error="";forkJoin({careers:this.api.getCareers(this.teamId),managers:this.api.getManagers(),current:this.api.getCurrentManagers(this.teamId)}).subscribe({next:r=>{this.careers=r.careers??[];this.managerDirectory=r.managers.content??[];this.managers=this.managerDirectory.filter(m=>m.status==="FREE");this.currentManagers=r.current.managers??[];this.loading=false;},error:()=>{this.loading=false;this.error="Career or manager data could not be loaded.";}});}
 createOffer():void{if(!this.selectedManagerId||this.saving)return;this.saving=true;this.error="";this.api.createOffer(this.selectedManagerId,this.teamId,this.duration,this.yearStart,this.renewable,this.salary).subscribe({next:()=>{this.saving=false;this.selectedManagerId="";this.load();},error:()=>{this.saving=false;this.error="The manager offer could not be created. Check the manager's availability and offer terms.";}});}
 appoint(career:TeamCareer):void{if(career.status!=="ACCEPTED"||this.saving)return;this.saving=true;this.error="";this.api.appointManager(this.teamId,career.id,career.managerId).pipe(switchMap(()=>{const previous=this.currentManagers.filter(m=>m.id!==career.managerId);return previous.length?forkJoin(previous.map(m=>this.api.removeManager(this.teamId,m.id))):of([]);})).subscribe({next:()=>{this.saving=false;this.load();},error:()=>{this.saving=false;this.error="The accepted manager could not be appointed. The current manager assignment was left unchanged.";}});}
 managerName(id:string):string{return this.managerDirectory.find(m=>m.id===id)?.name || this.currentManagers.find(m=>m.id===id)?.name || "Manager record";}
 label(v:string):string{return(v??"").replace(/_/g," ").toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());}
}