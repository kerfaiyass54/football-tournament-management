import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { PaginatedTableComponent, TableColumn } from "../../../shared/components/paginated-table/paginated-table.component";
import { AdminWorkspaceApi, PlayerRecord } from "../core/admin-workspace.api";
@Component({ selector:"app-players-manage", standalone:true, imports:[CommonModule, PaginatedTableComponent], templateUrl:"./players-manage.html", styleUrl:"./players-manage.css" })
export class PlayersManage implements OnInit {
 readonly columns: TableColumn[] = [{ key: "name", label: "Player" }, { key: "position", label: "Position" }, { key: "nationality", label: "Nationality" }, { key: "team", label: "Team" }, { key: "ability", label: "Ability" }, { key: "value", label: "Market value" }, { key: "status", label: "Status" }];
 private readonly api=inject(AdminWorkspaceApi);
 players:Array<{id:string;name:string;position:string;nationality:string;team:string;ability:number;value:string;status:string}>=[];
 loading=false;error="";total=0;page=0;totalPages=0;
 ngOnInit():void{this.load();}
 load():void{this.loading=true;this.error="";this.api.players(this.page,20).subscribe({next:r=>{this.players=(r.content??[]).map((p:PlayerRecord)=>({id:p.id,name:p.name,position:p.position,nationality:p.nationality,team:p.teamId?"Assigned":"—",ability:p.ability??0,value:new Intl.NumberFormat("en",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(p.marketValue??0),status:p.status}));this.total=r.totalElements??this.players.length;this.totalPages=r.totalPages??1;this.loading=false;},error:()=>{this.error="Player service is unavailable. Check the configured Player service URL.";this.loading=false;}});}
 remove(p:{id:string;name:string}):void{if(!confirm("Delete player "+p.name+"?"))return;this.api.deletePlayer(p.id).subscribe({next:()=>this.load(),error:()=>this.error="Player could not be deleted."});}
 goToPage(nextPage:number):void{this.page=nextPage;this.load();}
 previous():void{if(this.page>0){this.page--;this.load();}} next():void{if(this.page+1<this.totalPages){this.page++;this.load();}}
}