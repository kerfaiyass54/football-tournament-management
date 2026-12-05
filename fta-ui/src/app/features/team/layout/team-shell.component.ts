import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-team-shell',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="team-app">
      <header class="team-topbar">
        <a class="team-brand" routerLink="/team" aria-label="Team home">
          <span class="brand-mark"><i class="bi bi-shield-fill"></i></span>
          <span>CLUB<span class="brand-light">HOUSE</span><small>TEAM OPERATIONS</small></span>
        </a>
        <div class="topbar-center"><span class="live-dot"></span> CLUB WORKSPACE <span class="topbar-divider">/</span> TEAM PORTAL</div>
        <div class="topbar-actions">
          <button class="icon-action" aria-label="Notifications"><i class="bi bi-bell"></i><span class="notification-dot"></span></button>
          <div class="user-chip"><span class="user-avatar">TC</span><span><b>Team Coordinator</b><small>Club staff</small></span><i class="bi bi-chevron-down"></i></div>
        </div>
      </header>
      <div class="team-frame">
        <aside class="team-sidebar">
          <div class="club-identity"><div class="club-crest"><i class="bi bi-shield-shaded"></i></div><div><b>Your Club</b><small>Senior team · 2026/27</small></div><i class="bi bi-three-dots"></i></div>
          <div class="nav-caption">TEAM WORKSPACE</div>
          <nav class="team-nav" aria-label="Team navigation">
            <a routerLink="/team" routerLinkActive="active" [routerLinkActiveOptions]="{exact:true}"><i class="bi bi-grid-1x2"></i><span>Overview</span></a>
            <a routerLink="/team/players" routerLinkActive="active"><i class="bi bi-people"></i><span>Players</span><em>24</em></a>
            <a routerLink="/team/manager" routerLinkActive="active"><i class="bi bi-person-badge"></i><span>Manager</span></a>
            <a routerLink="/team/transfers" routerLinkActive="active"><i class="bi bi-arrow-left-right"></i><span>Transfers</span><em class="nav-count">3</em></a>
            <a routerLink="/team/tournaments" routerLinkActive="active"><i class="bi bi-trophy"></i><span>Tournaments</span></a>
            <a routerLink="/team/schedule" routerLinkActive="active"><i class="bi bi-calendar3"></i><span>Schedule</span></a>
            <a routerLink="/team/trainings" routerLinkActive="active"><i class="bi bi-activity"></i><span>Trainings</span></a>
            <a routerLink="/team/buildings" routerLinkActive="active"><i class="bi bi-buildings"></i><span>Facilities</span></a>
          </nav>
          <div class="sidebar-bottom"><div class="season-card"><span class="season-kicker">CURRENT SEASON</span><b>2026 / 2027</b><span class="season-progress"><i></i></span><small>Season in progress</small></div><a class="help-link" href="mailto:support@example.com"><i class="bi bi-life-preserver"></i> Help & support</a></div>
        </aside>
        <main class="team-main"><router-outlet /></main>
      </div>
    </div>
  `
})
export class TeamShellComponent {}