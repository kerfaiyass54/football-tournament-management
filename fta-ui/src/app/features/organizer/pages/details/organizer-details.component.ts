import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RevealDirective } from '../../../team/shared/reveal.directive';
import { OrganizerDialogComponent } from '../../shared/organizer-dialog.component';
import { OrganizerProfile } from '../../models/organizer.models';
@Component({ selector: 'app-organizer-details', standalone: true, imports: [FormsModule, RevealDirective, OrganizerDialogComponent], template: `
<div class="team-page">
 <section class="page-heading" appReveal><div><div class="eyebrow"><span class="eyebrow-line"></span> ORGANIZER WORKSPACE</div><h1>Event operations<span>.</span></h1><p class="page-subtitle">Your organization profile, competition activity and operational snapshot.</p></div><div class="heading-actions"><button class="btn-accent" (click)="edit()"><i class="bi bi-pencil-square"></i> Edit organizer details</button></div></section>
 <section class="hero-match organizer-hero" appReveal><div class="hero-noise"></div><div class="hero-match-copy"><span class="match-kicker"><i class="bi bi-broadcast-pin"></i> ORGANIZER PROFILE · VERIFIED WORKSPACE</span><h2>{{profile.organization}}<br><span>in control.</span></h2><p>Central command for tournaments, officials, teams, fixtures and matchday tickets.</p><div class="match-meta"><span><i class="bi bi-geo-alt"></i> {{profile.location}}</span><span><i class="bi bi-calendar3"></i> Since {{profile.founded}}</span><span><i class="bi bi-check-circle"></i> {{profile.status}}</span></div></div><div class="match-versus"><div class="versus-team"><span class="versus-crest"><i class="bi bi-trophy-fill"></i></span><b>ORGANIZER</b></div><span class="versus-label">·</span><div class="versus-team opponent"><span class="versus-crest"><i class="bi bi-people-fill"></i></span><b>FOOTBALL NETWORK</b></div></div></section>
 <section class="stats-grid" appReveal>
  <article class="stat-card"><div class="stat-top">Active tournaments <span class="stat-icon lime"><i class="bi bi-trophy"></i></span></div><strong>08</strong><small>Across 3 competition formats</small></article>
  <article class="stat-card"><div class="stat-top">Registered teams <span class="stat-icon violet"><i class="bi bi-shield"></i></span></div><strong>64</strong><small>6 registrations under review</small></article>
  <article class="stat-card"><div class="stat-top">Certified referees <span class="stat-icon blue"><i class="bi bi-person-badge"></i></span></div><strong>32</strong><small>24 available this week</small></article>
  <article class="stat-card"><div class="stat-top">Matches scheduled <span class="stat-icon orange"><i class="bi bi-calendar-check"></i></span></div><strong>126</strong><small>12 fixtures in the next 7 days</small></article>
 </section>
 <section class="dashboard-columns">
  <article class="panel-card" appReveal><div class="panel-heading"><div><span class="eyebrow">ORGANIZATION PROFILE</span><h3>Organizer details</h3></div><button class="row-action" aria-label="Edit profile" (click)="edit()"><i class="bi bi-pencil"></i></button></div>
   <div class="detail-grid organizer-detail-grid"><div class="detail-tile"><small>Contact person</small><b>{{profile.name}}</b></div><div class="detail-tile"><small>Organization</small><b>{{profile.organization}}</b></div><div class="detail-tile"><small>Account status</small><b>{{profile.status}}</b></div></div>
   <div class="contract-line"><span>Email address</span><b>{{profile.email}}</b></div><div class="contract-line"><span>Phone number</span><b>{{profile.phone}}</b></div><div class="contract-line"><span>Website</span><b>{{profile.website}}</b></div><div class="contract-line"><span>Headquarters</span><b>{{profile.location}}</b></div>
  </article>
  <article class="panel-card" appReveal><div class="panel-heading"><div><span class="eyebrow">UP NEXT</span><h3>Operational priorities</h3></div><span class="panel-icon"><i class="bi bi-lightning-charge"></i></span></div>
   <div class="activity-row"><span class="activity-icon green"><i class="bi bi-calendar-event"></i></span><div><b>Finalize matchday assignments</b><small>4 fixtures need referee confirmation</small></div><span class="status-pill status-negotiating">Today</span></div>
   <div class="activity-row"><span class="activity-icon purple"><i class="bi bi-shield-check"></i></span><div><b>Review team registrations</b><small>6 applications awaiting validation</small></div><span class="status-pill status-upcoming">Review</span></div>
   <div class="activity-row"><span class="activity-icon amber"><i class="bi bi-ticket-perforated"></i></span><div><b>Ticket sales monitoring</b><small>Matchday 8 · 72% of capacity</small></div><span class="status-pill status-completed">On track</span></div>
  </article>
 </section>
 <section class="panel-card activity-panel" appReveal><div class="panel-heading"><div><span class="eyebrow">RECENT ACTIVITY</span><h3>Workspace timeline</h3></div><span class="subtle-count">Last 7 days</span></div>
  <div class="activity-row"><span class="activity-icon green"><i class="bi bi-plus-circle"></i></span><div><b>North District Cup registration opened</b><small>Tournament management · Registration</small></div><time>Today, 09:20</time></div>
  <div class="activity-row"><span class="activity-icon purple"><i class="bi bi-person-check"></i></span><div><b>Referee assignments updated</b><small>Officials · Matchday 8</small></div><time>Yesterday</time></div>
  <div class="activity-row"><span class="activity-icon amber"><i class="bi bi-ticket"></i></span><div><b>Ticket category reached 70% capacity</b><small>Stadium operations · General admission</small></div><time>Dec 02</time></div>
 </section>
</div>
<app-organizer-dialog [open]="dialogOpen" title="Update organizer details" description="Keep your organization contact and profile information current." (closed)="dialogOpen=false">
 <form (ngSubmit)="save()" class="form-grid">
  <div class="form-field"><label>Contact person</label><input name="name" [(ngModel)]="draft.name" required></div>
  <div class="form-field"><label>Organization name</label><input name="organization" [(ngModel)]="draft.organization" required></div>
  <div class="form-field"><label>Email</label><input type="email" name="email" [(ngModel)]="draft.email" required></div>
  <div class="form-field"><label>Phone</label><input name="phone" [(ngModel)]="draft.phone"></div>
  <div class="form-field"><label>Headquarters</label><input name="location" [(ngModel)]="draft.location"></div>
  <div class="form-field"><label>Website</label><input name="website" [(ngModel)]="draft.website"></div>
  <div class="form-field"><label>Founded</label><input type="number" name="founded" [(ngModel)]="draft.founded"></div>
  <div class="dialog-actions form-field full"><button type="button" class="btn-quiet" (click)="dialogOpen=false">Cancel</button><button class="btn-accent" type="submit">Save changes</button></div>
 </form>
</app-organizer-dialog>` })
export class OrganizerDetailsComponent {
 profile: OrganizerProfile = { id:'ORG-001', name:'Alexandra Morgan', organization:'Continental Football Association', email:'operations@continentalfa.org', phone:'+49 711 555 0180', location:'Stuttgart, Germany', website:'www.continentalfa.org', founded:1998, status:'Active' };
 draft: OrganizerProfile = {...this.profile}; dialogOpen = false;
 edit(): void { this.draft = {...this.profile}; this.dialogOpen = true; }
 save(): void { this.profile = {...this.draft}; this.dialogOpen = false; }
}
