import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { forkJoin, of } from "rxjs";
import { catchError } from "rxjs/operators";
import { OrganizerWorkspaceApi } from "../../core/organizer-workspace.api";
interface TournamentOption { id: string; name: string; }
interface RefereeOption { id: string; name: string; nationality: string; }
interface FixtureRow { id: string; date: string; time: string; homeTeamName: string; awayTeamName: string; tournamentName: string; stadiumName: string; refereeName: string; round: string; status: string; }
interface ParticipationRow { id: string; playerName: string; minutesPlayed: number; rating: number; cards: string[]; goals: number; assists: number; }
@Component({selector:"app-organizer-schedule",standalone:true,imports:[CommonModule,FormsModule],templateUrl:"./organizer-schedule.component.html",styleUrl:"./organizer-schedule.component.css"})
export class OrganizerScheduleComponent implements OnInit {
 private readonly api=inject(OrganizerWorkspaceApi); private readonly route=inject(ActivatedRoute);
 organizerId=""; tournaments:TournamentOption[]=[]; referees:RefereeOption[]=[]; fixtures:FixtureRow[]=[]; participations:ParticipationRow[]=[];
 selectedTournamentId=""; selectedMatchId=""; selectedRefereeId=""; search=""; statusFilter="ALL"; loading=false; assigning=false; error=""; success="";
 ngOnInit():void { this.route.queryParamMap.subscribe(params=>{this.organizerId=params.get("organizerId")??"";if(!this.organizerId){this.error="Open the organizer calendar from your organizer workspace to manage fixtures and officials.";return;}this.loadWorkspace();});}
 loadWorkspace():void {this.loading=true;this.error="";forkJoin({tournaments:this.api.tournaments(),referees:this.api.referees().pipe(catchError(()=>of({content:[]})))}).subscribe({
  next:({tournaments,referees})=>{this.tournaments=(tournaments as any[]??[]).filter(row=>String(row.organizerId)===this.organizerId).map(row=>({id:String(row.id),name:row.name}));
   const rows=Array.isArray(referees)?referees:referees?.content??[];this.referees=rows.map((row:any)=>({id:String(row.id??row.Id),name:row.name??"Unnamed referee",nationality:row.nationality??""}));
   this.selectedTournamentId=this.tournaments[0]?.id??"";if(this.selectedTournamentId)this.loadFixtures();else this.loading=false;},
  error:()=>{this.loading=false;this.error="Tournament workspace could not be loaded.";}
 });}
 loadFixtures():void {if(!this.selectedTournamentId){this.fixtures=[];this.loading=false;return;}this.loading=true;this.error="";this.api.fixtures(this.selectedTournamentId).subscribe({next:rows=>{this.fixtures=rows as FixtureRow[]??[];this.loading=false;},error:()=>{this.loading=false;this.error="Tournament fixtures could not be loaded.";}});}
 get filteredFixtures():FixtureRow[]{return this.fixtures.filter(match=>(match.homeTeamName+" "+match.awayTeamName+" "+match.stadiumName+" "+match.refereeName).toLowerCase().includes(this.search.toLowerCase())&&(this.statusFilter==="ALL"||match.status===this.statusFilter)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));}
 selectMatch(match:FixtureRow):void {this.selectedMatchId=match.id;this.selectedRefereeId="";this.participations=[];this.api.matchParticipations(match.id).subscribe({next:rows=>this.participations=rows as ParticipationRow[]??[],error:()=>this.error="Player participations for this match could not be loaded."});}
 assignReferee():void {if(!this.selectedMatchId||!this.selectedRefereeId||this.assigning)return;this.assigning=true;this.error="";this.success="";this.api.assignReferee(this.selectedMatchId,this.selectedRefereeId).subscribe({next:()=>{const referee=this.referees.find(item=>item.id===this.selectedRefereeId);this.success=referee?referee.name+" assigned to the selected fixture.":"Referee assigned.";this.assigning=false;this.loadFixtures();},error:()=>{this.assigning=false;this.error="Referee assignment failed. Check the match and referee records.";}});}
 get selectedMatch():FixtureRow|undefined{return this.fixtures.find(match=>match.id===this.selectedMatchId);}
 count(status:string):number{return this.fixtures.filter(match=>match.status===status).length;}
}
