import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { TeamScheduleService } from "../../core/team-schedule.service";
import { MatchScheduleItem } from "../../core/team-schedule.models";

@Component({selector:"app-team-upcoming-matches",standalone:true,imports:[CommonModule,FormsModule],templateUrl:"./team-upcoming-matches.component.html",styleUrl:"./team-upcoming-matches.component.css"})
export class TeamUpcomingMatchesComponent implements OnInit {
 private readonly api=inject(TeamScheduleService);private readonly route=inject(ActivatedRoute);
 teams:Array<{id:string;name:string;city:string}>=[];teamId="";matches:MatchScheduleItem[]=[];loading=true;error="";statusFilter="ALL";
 ngOnInit():void{this.api.getTeams().subscribe({next:p=>{this.teams=p.content??[];const id=this.route.snapshot.paramMap.get("id");this.teamId=id&&this.teams.some(t=>t.id===id)?id:(this.teams[0]?.id??"");if(this.teamId)this.load();else{this.loading=false;this.error="No teams are available.";}},error:()=>{this.loading=false;this.error="Unable to load teams.";}});}
 selectTeam(id:string):void{this.teamId=id;this.load();}
 load():void{if(!this.teamId)return;this.loading=true;const today=new Date();const from=this.key(today);const to=this.key(new Date(today.getFullYear(),today.getMonth()+6,today.getDate()));this.api.getSchedule(this.teamId,from,to).subscribe({next:r=>{this.matches=(r.matches??[]).filter(m=>m.date.slice(0,10)>=from&&m.status!=="CANCELLED").sort((a,b)=>a.date.localeCompare(b.date)||(a.time??"").localeCompare(b.time??""));this.loading=false;},error:()=>{this.loading=false;this.error="Upcoming fixtures could not be loaded.";}});}
 get filtered():MatchScheduleItem[]{return this.matches.filter(m=>this.statusFilter==="ALL"||m.status===this.statusFilter);}
 opponent(m:MatchScheduleItem):string{return m.homeTeamId===this.teamId?(m.awayTeamName??"Opponent unavailable"):(m.homeTeamName??"Opponent unavailable");}
 venue(m:MatchScheduleItem):string{return m.homeTeamId===this.teamId?"Home":"Away";}
 key(d:Date):string{return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
 label(v:string):string{return(v??"").replace(/_/g," ").toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());}
}
