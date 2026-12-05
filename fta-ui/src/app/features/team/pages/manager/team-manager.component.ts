import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TeamManager } from '../../models/team.models';
import { TeamDialogComponent } from '../../shared/team-dialog.component';

@Component({selector:'app-team-manager',standalone:true,imports:[FormsModule,TeamDialogComponent],template:`
<div class="team-page">
 <section class="page-heading"><div><div class="eyebrow"><span class="eyebrow-line"></span> LEADERSHIP & STAFF</div><h1>The <span>manager.</span></h1><p class="page-subtitle">Manager profile, coaching philosophy and current appointment.</p></div><button class="btn-accent" (click)="openEditor()"><i class="bi bi-pencil-square"></i> Change manager</button></section>
 <section class="manager-hero"><div class="manager-avatar">{{initials(manager.name)}}</div><div class="manager-copy"><span class="eyebrow">CURRENT FIRST-TEAM MANAGER</span><h2>{{manager.name}}</h2><p>{{manager.nationality}} · Appointed {{manager.since}} · {{manager.formation}} system</p></div><span class="status-pill status-available">Active appointment</span></section>
 <section class="detail-grid" style="margin:15px 0"><div class="detail-tile"><small>Contract until</small><b>{{manager.contractUntil}}</b></div><div class="detail-tile"><small>Matches managed</small><b>42</b></div><div class="detail-tile"><small>Win percentage</small><b>64.3%</b></div></section>
 <section class="dashboard-columns">
  <article class="panel-card"><div class="panel-heading"><div><span class="eyebrow">COACHING PROFILE</span><h3>Manager information</h3></div><span class="panel-icon"><i class="bi bi-person-vcard"></i></span></div>
   <div class="contract-line"><span>Full name</span><b>{{manager.name}}</b></div><div class="contract-line"><span>Nationality</span><b>{{manager.nationality}}</b></div><div class="contract-line"><span>Preferred formation</span><b>{{manager.formation}}</b></div><div class="contract-line"><span>Appointment date</span><b>{{manager.since}}</b></div><div class="contract-line"><span>Contract expiry</span><b>{{manager.contractUntil}}</b></div>
  </article>
  <article class="panel-card"><div class="panel-heading"><div><span class="eyebrow">SEASON PERFORMANCE</span><h3>On the touchline</h3></div><span class="panel-icon"><i class="bi bi-graph-up-arrow"></i></span></div>
   <div class="detail-grid"><div class="detail-tile"><small>Played</small><b>42</b></div><div class="detail-tile"><small>Won</small><b>27</b></div><div class="detail-tile"><small>Drawn</small><b>8</b></div></div><div class="contract-line"><span>Goals scored</span><b>78</b></div><div class="contract-line"><span>Goals conceded</span><b>31</b></div><div class="contract-line"><span>Points per match</span><b>2.12</b></div>
  </article>
 </section>
 <section class="panel-card" style="margin-top:15px"><div class="panel-heading"><div><span class="eyebrow">APPOINTMENT HISTORY</span><h3>Leadership timeline</h3></div></div>
  <div class="activity-row"><span class="activity-icon green"><i class="bi bi-person-check"></i></span><div><b>{{manager.name}} · Current manager</b><small>First team · {{manager.since}} — Present</small></div><span class="status-pill status-available">Current</span></div>
  <div class="activity-row"><span class="activity-icon purple"><i class="bi bi-clock-history"></i></span><div><b>Previous coaching staff</b><small>Appointment history is shown for presentation only</small></div><span class="subtle-count">Archive</span></div>
 </section>
</div>
<app-team-dialog [open]="dialogOpen" title="Update manager details" description="Change the current manager profile for your team." (closed)="dialogOpen=false">
 <form (ngSubmit)="save()"><div class="form-grid">
  <div class="form-field full"><label>MANAGER NAME</label><input name="name" [(ngModel)]="draft.name" required></div>
  <div class="form-field"><label>NATIONALITY</label><input name="nationality" [(ngModel)]="draft.nationality" required></div>
  <div class="form-field"><label>PREFERRED FORMATION</label><select name="formation" [(ngModel)]="draft.formation"><option>4-3-3</option><option>4-2-3-1</option><option>3-5-2</option><option>4-4-2</option><option>3-4-3</option></select></div>
  <div class="form-field"><label>APPOINTED</label><input name="since" type="date" [(ngModel)]="draft.since" required></div>
  <div class="form-field"><label>CONTRACT UNTIL</label><input name="contractUntil" type="date" [(ngModel)]="draft.contractUntil" required></div>
 </div><div class="dialog-actions"><button type="button" class="btn-quiet" (click)="dialogOpen=false">Cancel</button><button type="submit" class="btn-accent">Save manager</button></div></form>
</app-team-dialog>`})
export class TeamManagerComponent{
 manager:TeamManager={id:'m1',name:'Marcus Reed',nationality:'England',since:'2025-06-18',formation:'4-3-3',contractUntil:'2027-06-30'};
 draft:TeamManager={...this.manager};dialogOpen=false;
 initials(name:string){return name.split(' ').map(x=>x[0]).join('').toUpperCase();}
 openEditor(){this.draft={...this.manager};this.dialogOpen=true;}
 save(){this.manager={...this.draft};this.dialogOpen=false;}
}