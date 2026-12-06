import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { AdminWorkspaceApi, SupporterRecord } from "../core/admin-workspace.api";
@Component({ selector:"app-supporters-manage", standalone:true, imports:[CommonModule], templateUrl:"./supporters-manage.html", styleUrl:"./supporters-manage.css" })
export class SupportersManage implements OnInit {
 private readonly api=inject(AdminWorkspaceApi);
 supporters:Array<{id:string;name:string;city:string;country:string;favorite:string;tickets:string;status:string}>=[];
 loading=false;error="";total=0;page=0;totalPages=0;
 ngOnInit():void{this.load();}
 load():void{this.loading=true;this.error="";this.api.supporters(this.page,20).subscribe({next:r=>{this.supporters=(r.content??[]).map((s:SupporterRecord)=>({id:s.id,name:s.name,city:String(s.age),country:s.nationality,favorite:s.locationId?"Assigned":"—",tickets:"—",status:"Registered"}));this.total=r.totalElements??this.supporters.length;this.totalPages=r.totalPages??1;this.loading=false;},error:()=>{this.error="Supporter service is unavailable. Check the configured Supporter service URL.";this.loading=false;}});}
 remove(s:{id:string;name:string}):void{if(!confirm("Delete supporter "+s.name+"?"))return;this.api.deleteSupporter(s.id).subscribe({next:()=>this.load(),error:()=>this.error="Supporter could not be deleted."});}
 previous():void{if(this.page>0){this.page--;this.load();}} next():void{if(this.page+1<this.totalPages){this.page++;this.load();}}
}