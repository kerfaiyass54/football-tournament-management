import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { AdminWorkspaceApi, OrganizerRecord } from "../core/admin-workspace.api";
@Component({ selector:"app-organizers-manage", standalone:true, imports:[CommonModule], templateUrl:"./organizers-manage.html", styleUrl:"./organizers-manage.css" })
export class OrganizersManage implements OnInit {
 private readonly api=inject(AdminWorkspaceApi);
 organizers:Array<{id:number;name:string;organization:string;region:string;tournaments:string;teams:string;status:string}>=[];
 loading=false;error="";total=0;page=0;totalPages=0;
 ngOnInit():void{this.load();}
 load():void{this.loading=true;this.error="";this.api.organizers(this.page,20).subscribe({next:r=>{this.organizers=(r.content??[]).map((o:OrganizerRecord)=>({id:o.id,name:o.name,organization:"—",region:"—",tournaments:"—",teams:"—",status:"Registered"}));this.total=r.totalElements??this.organizers.length;this.totalPages=r.totalPages??1;this.loading=false;},error:()=>{this.error="Organizer service is unavailable. Check the configured Organizer service URL.";this.loading=false;}});}
 remove(o:{id:number;name:string}):void{if(!confirm("Delete organizer "+o.name+"?"))return;this.api.deleteOrganizer(o.id).subscribe({next:()=>this.load(),error:()=>this.error="Organizer could not be deleted."});}
 previous():void{if(this.page>0){this.page--;this.load();}} next():void{if(this.page+1<this.totalPages){this.page++;this.load();}}
}