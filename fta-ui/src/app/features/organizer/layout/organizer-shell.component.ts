import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { OrganizerRevealDirective } from '../shared/organizer-reveal.directive';
@Component({ selector: 'app-organizer-shell', standalone: true, imports: [RouterOutlet, RouterLink, RouterLinkActive, OrganizerRevealDirective], template: `
<div class="team-app">
 <header class="team-topbar">
  <a class="team-brand" routerLink="/organizer" aria-label="Organizer home"><span class="brand-mark"><i class="bi bi-trophy-fill"></i></span><span>TOURNAMENT<span class="brand-light">HQ</span><small>ORGANIZER OPERATIONS</small></span></a>
  <div class="topbar-center"><span class="live-dot"></span> EVENT CONTROL <span class="topbar-divider">/</span> ORGANIZER PORTAL</div>
  <div class="topbar-actions"><button class="icon-action" aria-label="Notifications"><i class="bi bi-bell"></i><span class="notification-dot"></span></button><div class="user-chip"><span class="user-avatar">OR</span><span><b>Event Organizer</b><small>Competition staff</small></span><i class="bi bi-chevron-down"></i></div></div>
 </header>
 <div class="team-frame">
  <aside class="team-sidebar">
   <div class="club-identity"><div class="club-crest"><i class="bi bi-award-fill"></i></div><div><b>Organizer workspace</b><small>Season 2026 / 2027</small></div><i class="bi bi-three-dots"></i></div>
   <div class="nav-caption">EVENT MANAGEMENT</div>
   <nav class="team-nav" aria-label="Organizer navigation">
    <a routerLink="/organizer" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}"><i class="bi bi-grid-1x2"></i><span>Overview & details</span></a>
    <a routerLink="/organizer/tournaments" routerLinkActive="active"><i class="bi bi-trophy"></i><span>Tournaments</span></a>
    <a routerLink="/organizer/referees" routerLinkActive="active"><i class="bi bi-person-badge"></i><span>Referees</span></a>
    <a routerLink="/organizer/schedule" routerLinkActive="active"><i class="bi bi-calendar3"></i><span>Schedule</span></a>
    <a routerLink="/organizer/teams" routerLinkActive="active"><i class="bi bi-shield"></i><span>Teams</span></a>
    <a routerLink="/organizer/matches-tickets" routerLinkActive="active"><i class="bi bi-ticket-perforated"></i><span>Matches & ticketing</span></a>
   </nav>
   <div class="sidebar-bottom"><div class="season-card"><span class="season-kicker">ACTIVE SEASON</span><b>2026 / 2027</b><span class="season-progress"><i></i></span><small>Competition operations</small></div><a class="help-link" href="mailto:support@example.com"><i class="bi bi-life-preserver"></i> Help & support</a></div>
  </aside>
  <main class="team-main" appOrganizerReveal><router-outlet /></main>
 </div>
</div>` })
export class OrganizerShellComponent {}
