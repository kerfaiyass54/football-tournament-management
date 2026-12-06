import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { forkJoin, of } from "rxjs";
import { catchError } from "rxjs/operators";
import { OrganizerWorkspaceApi } from "../../core/organizer-workspace.api";
interface RefereeRow { id: string; name: string; nationality: string; assignedMatches: number; }
@Component({selector:"app-organizer-referees",standalone:true,imports:[CommonModule,FormsModule],templateUrl:"./organizer-referees.component.html",styleUrl:"./organizer-referees.component.css"})
export class OrganizerRefereesComponent implements OnInit {
 private readonly api=inject(OrganizerWorkspaceApi); private readonly route=inject(ActivatedRoute);
 organizerId=""; items:RefereeRow[]=[]; search=""; loading=false; error="";
 ngOnInit():void {this.route.queryParamMap.subscribe(params=>{this.organizerId=params.get("organizerId")??"";if(!this.organizerId){this.error="Open the referee directory from your organizer workspace to view officials for your tournaments.";return;}this.load();});}
 load():void {this.loading=true;this.error="";forkJoin({tournaments:this.api.tournaments(),referees:this.api.referees().pipe(catchError(()=>of({content:[]})))}).subscribe({
  next:({tournaments,referees})=>{const owned=(tournaments as any[]??[]).filter(t=>String(t.organizerId)===this.organizerId);const raw=Array.isArray(referees)?referees:referees?.content??[];
   const refs: RefereeRow[] = raw.map((r: any): RefereeRow => ({id:String(r.id??r.Id),name:r.name??"Unnamed referee",nationality:r.nationality??"",assignedMatches:0}));
   const fixtures$=owned.map(t=>this.api.fixtures(String(t.id)).pipe(catchError(()=>of([]))));
   if(!fixtures$.length){this.items=refs;this.loading=false;return;}
   forkJoin(fixtures$).subscribe({next:fixtureLists=>{const counts=new Map<string,number>();for(const list of fixtureLists as any[][])for(const match of list){const name=String(match.refereeName??"");if(name&&name!=="Unassigned"&&name!=="Referee unavailable")counts.set(name,(counts.get(name)??0)+1);}
    this.items=refs.map((ref: RefereeRow) => ({...ref,assignedMatches:counts.get(ref.name)??0}));this.loading=false;},error:()=>{this.items=refs;this.loading=false;}});
  },error:()=>{this.loading=false;this.error="Referee directory could not be loaded from the Referee service.";}
 });}
 get filtered():RefereeRow[]{return this.items.filter(ref=>(ref.name+" "+ref.nationality).toLowerCase().includes(this.search.toLowerCase()));}
 get assignedCount():number{return this.items.reduce((sum,ref)=>sum+ref.assignedMatches,0);}
 get unassignedCount():number{return this.items.filter(ref=>ref.assignedMatches===0).length;}
 initials(name:string):string{return name.split(" ").map(part=>part[0]??"").join("").slice(0,2).toUpperCase();}
}
