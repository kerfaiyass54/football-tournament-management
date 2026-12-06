import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { PaginatedTableComponent, TableColumn } from "../../../shared/components/paginated-table/paginated-table.component";
import { AdminWorkspaceApi, RefereeRecord } from "../core/admin-workspace.api";
@Component({ selector:"app-referees-manage", standalone:true, imports:[CommonModule, PaginatedTableComponent], templateUrl:"./referees-manage.html", styleUrl:"./referees-manage.css" })
export class RefereesManage implements OnInit {
 readonly columns: TableColumn[] = [{ key: "name", label: "Referee" }, { key: "region", label: "Nationality" }, { key: "organizer", label: "Organizer" }];
 private readonly api=inject(AdminWorkspaceApi);
 referees:Array<{id:number;name:string;region:string;organizer:string}>=[];
 loading=false;error="";total=0;page=0;totalPages=0;
 ngOnInit():void{this.load();}
 load():void{this.loading=true;this.error="";this.api.referees(this.page,20).subscribe({next:r=>{this.referees=(r.content??[]).map((x:RefereeRecord)=>({id:x.id,name:x.name,region:x.nationality,organizer:x.organizerId ? "Assigned" : "Not assigned"}));this.total=r.totalElements??this.referees.length;this.totalPages=r.totalPages??1;this.loading=false;},error:()=>{this.error="Referee service is unavailable. Check the configured Referee service URL.";this.loading=false;}});}
 remove(r:{id:number;name:string}):void{if(!confirm("Delete referee "+r.name+"?"))return;this.api.deleteReferee(r.id).subscribe({next:()=>this.load(),error:()=>this.error="Referee could not be deleted."});}
 goToPage(nextPage:number):void{this.page=nextPage;this.load();}
 previous():void{if(this.page>0){this.page--;this.load();}} next():void{if(this.page+1<this.totalPages){this.page++;this.load();}}
}