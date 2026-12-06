import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { AdminWorkspaceApi, BuilderRecord } from "../core/admin-workspace.api";
@Component({ selector:"app-builders-manage", standalone:true, imports:[CommonModule], templateUrl:"./builders-manage.html", styleUrl:"./builders-manage.css" })
export class BuildersManage implements OnInit {
 private readonly api=inject(AdminWorkspaceApi);
 builders:Array<{id:number;name:string;company:string;expertise:string;venues:string;projects:string;status:string}>=[];
 loading=false;error="";total=0;page=0;totalPages=0;
 ngOnInit():void{this.load();}
 load():void{this.loading=true;this.error="";this.api.builders(this.page,20).subscribe({next:r=>{this.builders=(r.content??[]).map((b:BuilderRecord)=>({id:b.id,name:b.name,company:b.nationality,expertise:b.expertise,venues:String(b.yearEstablished),projects:new Intl.NumberFormat("en",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(b.price),status:"Registered"}));this.total=r.totalElements??this.builders.length;this.totalPages=r.totalPages??1;this.loading=false;},error:()=>{this.error="Builder service is unavailable. Check the configured Builder service URL.";this.loading=false;}});}
 remove(b:{id:number;name:string}):void{if(!confirm("Delete builder "+b.name+"?"))return;this.api.deleteBuilder(b.id).subscribe({next:()=>this.load(),error:()=>this.error="Builder could not be deleted."});}
 previous():void{if(this.page>0){this.page--;this.load();}} next():void{if(this.page+1<this.totalPages){this.page++;this.load();}}
}