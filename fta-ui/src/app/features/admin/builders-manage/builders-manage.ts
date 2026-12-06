import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { PaginatedTableComponent, TableColumn } from "../../../shared/components/paginated-table/paginated-table.component";
import { AdminWorkspaceApi, BuilderRecord } from "../core/admin-workspace.api";
@Component({ selector:"app-builders-manage", standalone:true, imports:[CommonModule, PaginatedTableComponent], templateUrl:"./builders-manage.html", styleUrl:"./builders-manage.css" })
export class BuildersManage implements OnInit {
 readonly columns: TableColumn[] = [{ key: "name", label: "Builder" }, { key: "nationality", label: "Nationality" }, { key: "expertise", label: "Expertise" }, { key: "yearEstablished", label: "Established" }, { key: "price", label: "Price" }];
 private readonly api=inject(AdminWorkspaceApi);
 builders:Array<{id:number;name:string;nationality:string;expertise:string;yearEstablished:number;price:string}>=[];
 loading=false;error="";total=0;page=0;totalPages=0;
 ngOnInit():void{this.load();}
 load():void{this.loading=true;this.error="";this.api.builders(this.page,20).subscribe({next:r=>{this.builders=(r.content??[]).map((b:BuilderRecord)=>({id:b.id,name:b.name,nationality:b.nationality,expertise:b.expertise,yearEstablished:b.yearEstablished,price:new Intl.NumberFormat("en",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(b.price)}));this.total=r.totalElements??this.builders.length;this.totalPages=r.totalPages??1;this.loading=false;},error:()=>{this.error="Builder service is unavailable. Check the configured Builder service URL.";this.loading=false;}});}
 remove(b:{id:number;name:string}):void{if(!confirm("Delete builder "+b.name+"?"))return;this.api.deleteBuilder(b.id).subscribe({next:()=>this.load(),error:()=>this.error="Builder could not be deleted."});}
 goToPage(nextPage:number):void{this.page=nextPage;this.load();}
 previous():void{if(this.page>0){this.page--;this.load();}} next():void{if(this.page+1<this.totalPages){this.page++;this.load();}}
}