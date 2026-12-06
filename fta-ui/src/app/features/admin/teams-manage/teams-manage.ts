import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { PaginatedTableComponent, TableColumn } from "../../../shared/components/paginated-table/paginated-table.component";
import { AdminWorkspaceApi, TeamRecord } from "../core/admin-workspace.api";
@Component({ selector:"app-teams-manage", standalone:true, imports:[CommonModule, PaginatedTableComponent], templateUrl:"./teams-manage.html", styleUrl:"./teams-manage.css" })
export class TeamsManage implements OnInit {
 readonly columns: TableColumn[] = [{ key: "name", label: "Team" }, { key: "city", label: "City" }, { key: "rank", label: "Ranking" }, { key: "players", label: "Squad" }, { key: "manager", label: "Manager" }, { key: "stadium", label: "Stadium" }, { key: "budget", label: "Budget" }, { key: "status", label: "Status" }];
 private readonly api=inject(AdminWorkspaceApi);
 teams:Array<{id:string;name:string;city:string;rank:string;players:number;manager:string;stadium:string;budget:string;status:string}>=[];
 loading=false;error="";total=0;page=0;totalPages=0;
 ngOnInit():void{this.load();}
 load():void{this.loading=true;this.error="";this.api.teams(this.page,20).subscribe({next:r=>{this.teams=(r.content??[]).map((t:TeamRecord)=>({id:t.id,name:t.name,city:t.city,rank:t.ranking==null?"—":String(t.ranking),players:t.playerIds?.length??0,manager:t.managerIds?.length?"Assigned":"—",stadium:t.stadiumId?"Assigned":"—",budget:t.budget==null?"—":new Intl.NumberFormat("en",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(t.budget),status:t.status}));this.total=r.totalElements??this.teams.length;this.totalPages=r.totalPages??1;this.loading=false;},error:()=>{this.error="Team service is unavailable. Check the configured Team service URL.";this.loading=false;}});}
 remove(t:{id:string;name:string}):void{if(!confirm("Delete team "+t.name+"?"))return;this.api.deleteTeam(t.id).subscribe({next:()=>this.load(),error:()=>this.error="Team could not be deleted."});}
 goToPage(nextPage:number):void{this.page=nextPage;this.load();}
 previous():void{if(this.page>0){this.page--;this.load();}} next():void{if(this.page+1<this.totalPages){this.page++;this.load();}}
}