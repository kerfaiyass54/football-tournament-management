import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { AdminWorkspaceApi, RefereeRecord } from "../core/admin-workspace.api";
@Component({ selector:"app-referees-manage", standalone:true, imports:[CommonModule], templateUrl:"./referees-manage.html", styleUrl:"./referees-manage.css" })
export class RefereesManage implements OnInit {
 private readonly api=inject(AdminWorkspaceApi);
 referees:Array<{id:number;name:string;grade:string;region:string;matches:string;rating:string;status:string}>=[];
 loading=false;error="";total=0;page=0;totalPages=0;
 ngOnInit():void{this.load();}
 load():void{this.loading=true;this.error="";this.api.referees(this.page,20).subscribe({next:r=>{this.referees=(r.content??[]).map((x:RefereeRecord)=>({id:x.id,name:x.name,grade:"Referee",region:x.nationality,matches:"—",rating:"—",status:"Registered"}));this.total=r.totalElements??this.referees.length;this.totalPages=r.totalPages??1;this.loading=false;},error:()=>{this.error="Referee service is unavailable. Check the configured Referee service URL.";this.loading=false;}});}
 remove(r:{id:number;name:string}):void{if(!confirm("Delete referee "+r.name+"?"))return;this.api.deleteReferee(r.id).subscribe({next:()=>this.load(),error:()=>this.error="Referee could not be deleted."});}
 previous():void{if(this.page>0){this.page--;this.load();}} next():void{if(this.page+1<this.totalPages){this.page++;this.load();}}
}