import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { forkJoin, of } from "rxjs";
import { catchError } from "rxjs/operators";
import { API_CONFIG } from "../../../../shared/config/api.config";
import { SupporterWorkspaceApi } from "../../core/supporter-workspace.api";
import { HttpClient } from "@angular/common/http";

interface NewsItem { id:string; category:"TRANSFER"|"INJURY"|"MANAGER"; title:string; summary:string; teamName:string; date:string; }

@Component({selector:"app-supporter-news",standalone:true,imports:[CommonModule],templateUrl:"./supporter-news.component.html",styleUrl:"./supporter-news.component.css"})
export class SupporterNewsComponent implements OnInit {
  private readonly supporterApi=inject(SupporterWorkspaceApi);
  private readonly http=inject(HttpClient);
  items:NewsItem[]=[];
  loading=false;
  error="";
  filter="ALL";
  ngOnInit():void{this.load();}
  load():void{
    this.loading=true;this.error="";
    this.supporterApi.teams(0,100).subscribe({
      next:(response:any)=>{
        const teams=Array.isArray(response)?response:(response?.content??response?.teams??[]);
        if(!teams.length){this.items=[];this.loading=false;return;}
        forkJoin(teams.map((team:any)=>{
          const teamId=String(team.id??"");
          if(!teamId)return of({team,transfers:[],injuries:[],roster:null,managers:[]});
          return forkJoin({
            transfers:this.http.get<any>(`${API_CONFIG.services.team}/${encodeURIComponent(teamId)}/transfers?page=0&size=30`).pipe(catchError(()=>of({content:[]}))),
            injuries:this.http.get<any[]>(`${API_CONFIG.services.injury}/teams/${encodeURIComponent(teamId)}/current`).pipe(catchError(()=>of([]))),
            roster:this.supporterApi.teamRoster(teamId).pipe(catchError(()=>of(null))),
            managers:this.http.get<any>(`${API_CONFIG.services.team}/${encodeURIComponent(teamId)}/managers`).pipe(catchError(()=>of({managers:[]})))
          }).pipe(
            // Preserve the team label alongside each existing service response.
            // IDs are used only for the API calls and player-name resolution.
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (source:any)=>new (source.constructor as any)((subscriber:any)=>source.subscribe({next:(data:any)=>subscriber.next({team, ...data}),error:(e:any)=>subscriber.error(e),complete:()=>subscriber.complete()}))
          );
        })).subscribe({
          next:groups=>{
            this.items=groups.flatMap((group:any)=>{
              const teamName=group.team.name??group.team.teamName??"Team";
              const transfers=Array.isArray(group.transfers)?group.transfers:(group.transfers?.content??[]);
              const injuries=Array.isArray(group.injuries)?group.injuries:[];
              const players=group.roster?.players??group.roster?.content??[];
              const managers=Array.isArray(group.managers)?group.managers:(group.managers?.managers??group.managers?.content??[]);
              const transferNews=transfers.map((t:any)=>({id:`transfer-${t.id}`,category:"TRANSFER" as const,title:`${t.playerName??"Player transfer"} · ${teamName}`,summary:`${t.status??"Transfer"} · ${t.transferFee??t.fee??"Fee not disclosed"} ${t.currency??""}`,teamName,date:t.transferDate??t.createdAt??""}));
              const injuryNews=injuries.map((inj:any)=>{const player=players.find((p:any)=>String(p.id)===String(inj.playerId));return{id:`injury-${inj.id}`,category:"INJURY" as const,title:`${player?.name??"Player update"} · ${teamName}`,summary:`${inj.type??"Injury"} · ${inj.status??"Current"} · ${inj.duration??"—"} days`,teamName,date:inj.dateOfInjury??inj.createdAt??""};});
              const managerNews=managers.map((m:any)=>({id:`manager-${m.id??m.name}-${group.team.id}`,category:"MANAGER" as const,title:`${m.name??m.managerName??"Manager"} leads ${teamName}`,summary:`Current manager assignment · ${m.status??"Active"}`,teamName,date:m.startDate??m.assignedAt??""}));
              return [...transferNews,...injuryNews,...managerNews];
            }).sort((a,b)=>(b.date??"").localeCompare(a.date??""));
            this.loading=false;
          },
          error:()=>{this.loading=false;this.error="Club updates could not be aggregated from the existing services.";}
        });
      },
      error:()=>{this.loading=false;this.error="The supporter team directory could not be loaded.";}
    });
  }
  get filtered():NewsItem[]{return this.items.filter(item=>this.filter==="ALL"||item.category===this.filter);}
  get transfers():number{return this.items.filter(i=>i.category==="TRANSFER").length;}
  get injuries():number{return this.items.filter(i=>i.category==="INJURY").length;}
  get managers():number{return this.items.filter(i=>i.category==="MANAGER").length;}
}