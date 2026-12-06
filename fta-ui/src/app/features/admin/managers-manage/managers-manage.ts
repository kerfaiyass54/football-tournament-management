import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { PaginatedTableComponent, TableColumn } from "../../../shared/components/paginated-table/paginated-table.component";
import { AdminWorkspaceApi, ManagerRecord } from "../core/admin-workspace.api";
@Component({ selector:"app-managers-manage", standalone:true, imports:[CommonModule, PaginatedTableComponent], templateUrl:"./managers-manage.html", styleUrl:"./managers-manage.css" })
export class ManagersManage implements OnInit {
 readonly columns: TableColumn[] = [{ key: "name", label: "Manager" }, { key: "birth", label: "Year of birth" }, { key: "nationality", label: "Nationality" }, { key: "career", label: "Career" }, { key: "teams", label: "Teams" }, { key: "status", label: "Status" }];
 private readonly api=inject(AdminWorkspaceApi);
 managers:Array<{id:string;name:string;birth:number;nationality:string;career:string;teams:string;status:string}>=[];
 loading=false;error="";total=0;page=0;totalPages=0;
 ngOnInit():void{this.load();}
 load():void{this.loading=true;this.error="";this.api.managers(this.page,20).subscribe({next:r=>{this.managers=(r.content??[]).map((m:ManagerRecord)=>({id:m.id,name:m.name,birth:m.yearOfBirth,nationality:m.nationality,career:"—",teams:"—",status:m.status}));this.total=r.totalElements??this.managers.length;this.totalPages=r.totalPages??1;this.loading=false;},error:()=>{this.error="Manager service is unavailable. Check the configured Manager service URL.";this.loading=false;}});}
 remove(m:{id:string;name:string}):void{if(!confirm("Delete manager "+m.name+"?"))return;this.api.deleteManager(m.id).subscribe({next:()=>this.load(),error:()=>this.error="Manager could not be deleted."});}
 goToPage(nextPage:number):void{this.page=nextPage;this.load();}
 previous():void{if(this.page>0){this.page--;this.load();}} next():void{if(this.page+1<this.totalPages){this.page++;this.load();}}
}