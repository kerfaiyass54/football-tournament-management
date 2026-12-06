import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { forkJoin } from "rxjs";
import { TeamTournamentDetailsService, TournamentRecord, TournamentStanding, TournamentMatch, TournamentResult, TeamPerformanceRow } from "../../core/team-tournament-details.service";
import { TeamRosterService } from "../../core/team-roster.service";

@Component({selector:"app-team-tournament-details",standalone:true,imports:[CommonModule,RouterLink],templateUrl:"./team-tournament-details.component.html",styleUrl:"./team-tournament-details.component.css"})
export class TeamTournamentDetailsComponent implements OnInit {
 private readonly api=inject(TeamTournamentDetailsService);private readonly teamsApi=inject(TeamRosterService);private readonly route=inject(ActivatedRoute);
 tournament:TournamentRecord|null=null;standings:TournamentStanding[]=[];matches:TournamentMatch[]=[];results:TournamentResult[]=[];performances:TeamPerformanceRow[]=[];teamNames=new Map<string,string>();loading=true;error="";
 ngOnInit():void{const id=this.route.snapshot.paramMap.get("id");if(!id){this.loading=false;this.error="Tournament identifier is missing.";return;}forkJoin({tournament:this.api.getTournament(id),standings:this.api.getStandings(id),matches:this.api.getMatches(id),results:this.api.getResults(id),teams:this.teamsApi.getTeams()}).subscribe({next:r=>{this.tournament=r.tournament;this.standings=r.standings??[];this.matches=r.matches??[];this.results=r.results??[];for(const t of r.teams.content??[])this.teamNames.set(t.id,t.name);const ids=(r.tournament.teamIds??[]).slice(0,30);if(!ids.length){this.loading=false;return;}forkJoin(ids.map(teamId=>this.api.getTeamPerformance(teamId))).subscribe({next:results=>{this.performances=results.flatMap(x=>x.playerPerformances??[]);this.loading=false;},error:()=>{this.loading=false;this.error="Player performance analytics are unavailable; tournament results are still shown.";}});},error:()=>{this.loading=false;this.error="Tournament details could not be loaded.";}});}
 resultFor(matchId:string):TournamentResult|undefined{return this.results.find(r=>r.matchId===matchId);}
 teamName(id:string):string{return this.teamNames.get(id)??"Team";}
 playerStats(){return this.performances.flatMap(p=>{const rows=p.performances??[];return rows.map(r=>({name:p.playerName,match:r.match,minutes:r.minutesPlayed,rating:r.rating,goals:r.goals,assists:r.assists,cards:r.cards?.length??0}));}).sort((a,b)=>b.rating-a.rating);}
 label(v:string):string{return(v??"").replace(/_/g," ").toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());}
}
