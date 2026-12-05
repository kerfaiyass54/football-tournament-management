import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TeamPlayer } from '../../models/team.models';
import { TeamDialogComponent } from '../../shared/team-dialog.component';

@Component({
 selector:'app-team-players',standalone:true,imports:[FormsModule,TeamDialogComponent],
 template:`
 <div class="team-page">
  <section class="page-heading"><div><div class="eyebrow"><span class="eyebrow-line"></span> SQUAD MANAGEMENT</div><h1>The <span>squad.</span></h1><p class="page-subtitle">Your first team roster, player availability and performance at a glance.</p></div><button class="btn-accent" (click)="createPlayer()"><i class="bi bi-plus-lg"></i> Add player</button></section>
  <div class="stats-grid">
   <article class="stat-card"><div class="stat-top">Registered players <span class="stat-icon lime"><i class="bi bi-people"></i></span></div><strong>{{players.length}}</strong><small>First team roster</small></article>
   <article class="stat-card"><div class="stat-top">Available <span class="stat-icon blue"><i class="bi bi-check-circle"></i></span></div><strong>{{availableCount}}</strong><small>Ready for selection</small></article>
   <article class="stat-card"><div class="stat-top">In recovery <span class="stat-icon orange"><i class="bi bi-heart-pulse"></i></span></div><strong>{{injuredCount}}</strong><small>Medical / rehabilitation</small></article>
   <article class="stat-card"><div class="stat-top">Squad goals <span class="stat-icon violet"><i class="bi bi-bullseye"></i></span></div><strong>{{goalCount}}</strong><small>This season</small></article>
  </div>
  <div class="section-toolbar"><div class="toolbar-filters"><input class="filter-control filter-search" [(ngModel)]="search" placeholder="Search player or nationality..." aria-label="Search players"><select class="filter-control" [(ngModel)]="positionFilter"><option value="All">All positions</option><option>Goalkeeper</option><option>Defender</option><option>Midfielder</option><option>Forward</option></select><select class="filter-control" [(ngModel)]="statusFilter"><option value="All">All availability</option><option>Available</option><option>Injured</option><option>Suspended</option></select></div><span class="subtle-count">Showing {{pagePlayers.length}} of {{filteredPlayers.length}} players</span></div>
  <div class="table-wrap">
   <table class="team-table"><thead><tr><th>PLAYER</th><th>NUMBER</th><th>POSITION</th><th>AGE</th><th>APPS</th><th>G / A</th><th>STATUS</th><th>ACTIONS</th></tr></thead>
    <tbody>@for(player of pagePlayers;track player.id){<tr><td><div class="table-person"><span class="table-avatar">{{initials(player.name)}}</span><span><b>{{player.name}}</b><small>{{player.nationality}}</small></span></div></td><td>#{{player.number}}</td><td>{{player.position}}</td><td>{{player.age}}</td><td>{{player.appearances}}</td><td>{{player.goals}} / {{player.assists}}</td><td><span class="status-pill" [class.status-available]="player.status==='Available'" [class.status-injured]="player.status==='Injured'" [class.status-suspended]="player.status==='Suspended'">{{player.status}}</span></td><td><div class="row-actions"><button class="row-action" title="Edit player" (click)="editPlayer(player)"><i class="bi bi-pencil"></i></button><button class="row-action" title="Remove player" (click)="removePlayer(player.id)"><i class="bi bi-trash3"></i></button></div></td></tr>}@empty{<tr><td colspan="8"><div class="empty-state"><i class="bi bi-person-exclamation"></i>No players match your filters.</div></td></tr>}</tbody>
   </table>
   <div class="pagination-bar"><span>Page {{page}} of {{totalPages}}</span><div class="pagination-controls"><button class="page-btn" (click)="changePage(page-1)" [disabled]="page===1"><i class="bi bi-chevron-left"></i></button>@for(p of pages;track p){<button class="page-btn" [class.active]="p===page" (click)="changePage(p)">{{p}}</button>}<button class="page-btn" (click)="changePage(page+1)" [disabled]="page===totalPages"><i class="bi bi-chevron-right"></i></button></div></div>
  </div>
 </div>
 <app-team-dialog [open]="dialogOpen" [title]="editing?'Edit player':'Add player'" [description]="editing?'Update squad information.':'Add a player to your first team roster.'" (closed)="dialogOpen=false">
  <form (ngSubmit)="savePlayer()"><div class="form-grid">
   <div class="form-field full"><label>PLAYER NAME</label><input name="name" [(ngModel)]="draft.name" required placeholder="e.g. Alex Morgan"></div>
   <div class="form-field"><label>SHIRT NUMBER</label><input name="number" type="number" min="1" max="99" [(ngModel)]="draft.number" required></div>
   <div class="form-field"><label>POSITION</label><select name="position" [(ngModel)]="draft.position"><option>Goalkeeper</option><option>Defender</option><option>Midfielder</option><option>Forward</option></select></div>
   <div class="form-field"><label>AGE</label><input name="age" type="number" min="15" max="50" [(ngModel)]="draft.age" required></div>
   <div class="form-field"><label>NATIONALITY</label><input name="nationality" [(ngModel)]="draft.nationality" required></div>
   <div class="form-field full"><label>AVAILABILITY</label><select name="status" [(ngModel)]="draft.status"><option>Available</option><option>Injured</option><option>Suspended</option></select></div>
  </div><div class="dialog-actions"><button type="button" class="btn-quiet" (click)="dialogOpen=false">Cancel</button><button class="btn-accent" type="submit">{{editing?'Save changes':'Add to squad'}}</button></div></form>
 </app-team-dialog>`
})
export class TeamPlayersComponent{
 players:TeamPlayer[]=[
  {id:'p1',name:'Alex Morgan',number:9,position:'Forward',age:25,nationality:'England',appearances:21,goals:14,assists:5,status:'Available'},
  {id:'p2',name:'Jordan Mitchell',number:8,position:'Midfielder',age:27,nationality:'Scotland',appearances:23,goals:6,assists:9,status:'Available'},
  {id:'p3',name:'Daniel Lewis',number:4,position:'Defender',age:29,nationality:'Wales',appearances:19,goals:2,assists:1,status:'Available'},
  {id:'p4',name:'Lucas Bennett',number:1,position:'Goalkeeper',age:26,nationality:'England',appearances:22,goals:0,assists:0,status:'Available'},
  {id:'p5',name:'Ethan Clarke',number:11,position:'Forward',age:23,nationality:'Ireland',appearances:17,goals:8,assists:4,status:'Injured'},
  {id:'p6',name:'Noah Williams',number:6,position:'Midfielder',age:24,nationality:'England',appearances:20,goals:3,assists:7,status:'Available'},
  {id:'p7',name:'Oliver Reed',number:5,position:'Defender',age:30,nationality:'France',appearances:18,goals:1,assists:2,status:'Suspended'},
  {id:'p8',name:'Mason Taylor',number:7,position:'Forward',age:22,nationality:'England',appearances:15,goals:7,assists:3,status:'Available'},
  {id:'p9',name:'Leo Foster',number:2,position:'Defender',age:28,nationality:'Portugal',appearances:16,goals:0,assists:2,status:'Available'},
  {id:'p10',name:'Ryan Cooper',number:10,position:'Midfielder',age:26,nationality:'England',appearances:21,goals:5,assists:8,status:'Available'},
  {id:'p11',name:'Adam Brooks',number:13,position:'Goalkeeper',age:21,nationality:'England',appearances:2,goals:0,assists:0,status:'Available'},
  {id:'p12',name:'Finn Murphy',number:3,position:'Defender',age:24,nationality:'Ireland',appearances:12,goals:1,assists:1,status:'Injured'}
 ];
 search='';positionFilter='All';statusFilter='All';page=1;pageSize=8;dialogOpen=false;editing=false;draft:Partial<TeamPlayer>={};
 get filteredPlayers(){const q=this.search.toLowerCase();return this.players.filter(p=>(p.name.toLowerCase().includes(q)||p.nationality.toLowerCase().includes(q))&&(this.positionFilter==='All'||p.position===this.positionFilter)&&(this.statusFilter==='All'||p.status===this.statusFilter));}
 get totalPages(){return Math.max(1,Math.ceil(this.filteredPlayers.length/this.pageSize));}
 get pagePlayers(){return this.filteredPlayers.slice((this.page-1)*this.pageSize,this.page*this.pageSize);}
 get pages(){return Array.from({length:this.totalPages},(_,i)=>i+1);}
 get availableCount(){return this.players.filter(p=>p.status==='Available').length;}
 get injuredCount(){return this.players.filter(p=>p.status==='Injured').length;}
 get goalCount(){return this.players.reduce((sum,p)=>sum+p.goals,0);}
 initials(name:string){return name.split(' ').map(v=>v[0]).join('').slice(0,2).toUpperCase();}
 changePage(page:number){this.page=Math.min(this.totalPages,Math.max(1,page));}
 createPlayer(){this.editing=false;this.draft={position:'Midfielder',status:'Available',age:22,number:20,nationality:''};this.dialogOpen=true;}
 editPlayer(player:TeamPlayer){this.editing=true;this.draft={...player};this.dialogOpen=true;}
 savePlayer(){if(!this.draft.name?.trim())return;const item={...this.draft,id:this.draft.id??'p'+Date.now(),appearances:this.draft.appearances??0,goals:this.draft.goals??0,assists:this.draft.assists??0} as TeamPlayer;if(this.editing)this.players=this.players.map(p=>p.id===item.id?item:p);else this.players=[item,...this.players];this.dialogOpen=false;this.page=1;}
 removePlayer(id:string){this.players=this.players.filter(p=>p.id!==id);this.changePage(this.page);}
}