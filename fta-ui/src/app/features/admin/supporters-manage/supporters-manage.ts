import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { PaginatedTableComponent, TableColumn } from "../../../shared/components/paginated-table/paginated-table.component";
import { AdminWorkspaceApi, SupporterRecord } from "../core/admin-workspace.api";
@Component({ selector:"app-supporters-manage", standalone:true, imports:[CommonModule, PaginatedTableComponent], templateUrl:"./supporters-manage.html", styleUrl:"./supporters-manage.css" })
export class SupportersManage implements OnInit {
 readonly columns: TableColumn[] = [{ key: "name", label: "Supporter" }, { key: "age", label: "Age" }, { key: "nationality", label: "Nationality" }, { key: "location", label: "Location" }];
 private readonly api=inject(AdminWorkspaceApi);
 supporters:Array<{id:string;name:string;age:number;nationality:string;location:string}>=[];
 loading=false;error="";total=0;page=0;totalPages=0;
 ngOnInit():void{this.load();}
 load():void{this.loading=true;this.error="";this.api.supporters(this.page,20).subscribe({next:r=>{this.supporters=(r.content??[]).map((s:SupporterRecord)=>({id:s.id,name:s.name,age:s.age,nationality:s.nationality,location:s.locationId?"Assigned":"Not assigned"}));this.total=r.totalElements??this.supporters.length;this.totalPages=r.totalPages??1;this.loading=false;},error:()=>{this.error="Supporter service is unavailable. Check the configured Supporter service URL.";this.loading=false;}});}
 remove(s:{id:string;name:string}):void{if(!confirm("Delete supporter "+s.name+"?"))return;this.api.deleteSupporter(s.id).subscribe({next:()=>this.load(),error:()=>this.error="Supporter could not be deleted."});}
 goToPage(nextPage:number):void{this.page=nextPage;this.load();}
 previous():void{if(this.page>0){this.page--;this.load();}} next():void{if(this.page+1<this.totalPages){this.page++;this.load();}}
}