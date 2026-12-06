import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { RefereeMatchDetails, RefereeWorkspaceApi } from "../core/referee-workspace.api";
interface CalendarCell { key: string; day: number; inMonth: boolean; isToday: boolean; matches: RefereeMatchDetails[]; }
@Component({selector:"app-calendar-page",standalone:true,imports:[CommonModule,RouterLink],templateUrl:"./calendar-page.html",styleUrl:"./calendar-page.css"})
export class CalendarPage implements OnInit {
 private readonly api=inject(RefereeWorkspaceApi); private readonly route=inject(ActivatedRoute);
 refereeId=""; loading=false; error=""; matches:RefereeMatchDetails[]=[]; currentMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1);
 readonly weekdays=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]; cells:CalendarCell[]=[];
 ngOnInit():void{this.route.queryParamMap.subscribe(params=>{this.refereeId=params.get("refereeId")??"";if(!this.refereeId){this.error="Open the calendar with a refereeId query parameter.";return;}this.load();});}
 load():void{this.loading=true;this.error="";this.api.assignedMatches(this.refereeId).subscribe({next:rows=>{this.matches=rows??[];this.buildCalendar();this.loading=false;},error:()=>{this.loading=false;this.error="Assigned calendar fixtures could not be loaded."}});}
 get monthLabel():string{return this.currentMonth.toLocaleDateString(undefined,{month:"long",year:"numeric"});}
 get upcomingCount():number{return this.matches.filter(m=>m.status==="SCHEDULED"||m.status==="POSTPONED").length;}
 get liveCount():number{return this.matches.filter(m=>m.status==="IN_PROGRESS").length;}
 previousMonth():void{this.currentMonth=new Date(this.currentMonth.getFullYear(),this.currentMonth.getMonth()-1,1);this.buildCalendar();}
 nextMonth():void{this.currentMonth=new Date(this.currentMonth.getFullYear(),this.currentMonth.getMonth()+1,1);this.buildCalendar();}
 goToday():void{this.currentMonth=new Date(new Date().getFullYear(),new Date().getMonth(),1);this.buildCalendar();}
 private buildCalendar():void{
  const year=this.currentMonth.getFullYear(),month=this.currentMonth.getMonth();
  const first=new Date(year,month,1);const offset=(first.getDay()+6)%7;
  const start=new Date(year,month,1-offset);const today=this.dateKey(new Date());
  this.cells=Array.from({length:42},(_,index)=>{
   const date=new Date(start);date.setDate(start.getDate()+index);const key=this.dateKey(date);
   return{key,day:date.getDate(),inMonth:date.getMonth()===month,isToday:key===today,matches:this.matches.filter(match=>match.date===key).sort((a,b)=>(a.time??"").localeCompare(b.time??""))};
  });
 }
 private dateKey(date:Date):string{return [date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-");}
}
