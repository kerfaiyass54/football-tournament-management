import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { RevealDirective } from '../../shared/reveal.directive';
import { TeamStatCardComponent } from '../../shared/team-stat-card.component';

@Component({
  selector: 'app-team-dashboard',
  standalone: true,
  imports: [RouterLink, RevealDirective, TeamStatCardComponent],
  template: `
    <div class="team-page dashboard-page">
      <section class="page-heading reveal" appReveal>
        <div><div class="eyebrow"><span class="eyebrow-line"></span> YOUR CLUB AT A GLANCE</div><h1>Team <span>overview.</span></h1><p class="page-subtitle">Everything happening around your squad, in one place.</p></div>
        <div class="heading-actions"><button class="btn-quiet"><i class="bi bi-download"></i> Export report</button><a class="btn-accent" routerLink="/team/players"><i class="bi bi-people"></i> Manage squad</a></div>
      </section>
      <section class="hero-match reveal" appReveal>
        <div class="hero-noise"></div><div class="hero-match-copy"><span class="match-kicker"><i class="bi bi-broadcast-pin"></i> NEXT FIXTURE · LEAGUE</span><h2>Matchday<br><span>is calling.</span></h2><p>Get your squad ready for the next challenge.</p><div class="match-meta"><span><i class="bi bi-calendar-event"></i> Sat, 12 Dec 2026</span><span><i class="bi bi-clock"></i> 18:30</span><span><i class="bi bi-geo-alt"></i> Away</span></div><a routerLink="/team/schedule" class="hero-link">View match details <i class="bi bi-arrow-up-right"></i></a></div>
        <div class="match-versus"><div class="versus-team"><span class="versus-crest"><i class="bi bi-shield-fill"></i></span><b>YOUR CLUB</b></div><span class="versus-label">VS</span><div class="versus-team opponent"><span class="versus-crest"><i class="bi bi-shield"></i></span><b>RIVERSIDE FC</b></div></div>
        <div class="hero-match-index">01 <span>/ UPCOMING</span></div>
      </section>
      <section class="stats-grid reveal" appReveal>
        <app-team-stat-card label="Squad members" value="24" trend="+2 this season" icon="bi-people" tone="lime" />
        <app-team-stat-card label="League position" value="03" trend="↑ 2 places" icon="bi-bar-chart-line" tone="violet" />
        <app-team-stat-card label="Win rate" value="68%" trend="+8.4% this month" icon="bi-graph-up-arrow" tone="blue" />
        <app-team-stat-card label="Upcoming fixtures" value="05" trend="Next match in 7 days" icon="bi-calendar-check" tone="orange" />
      </section>
      <section class="dashboard-columns">
        <div class="panel-card reveal" appReveal>
          <div class="panel-heading"><div><span class="eyebrow">SQUAD SNAPSHOT</span><h3>Players to watch</h3></div><a routerLink="/team/players" class="text-link">Full squad <i class="bi bi-arrow-up-right"></i></a></div>
          <div class="player-highlight"><div class="player-monogram">AM</div><div class="player-info"><b>Alex Morgan</b><span>Forward · #09</span></div><span class="player-rating">8.9 <i class="bi bi-star-fill"></i></span></div>
          <div class="player-highlight"><div class="player-monogram alt-one">JM</div><div class="player-info"><b>Jordan Mitchell</b><span>Midfielder · #08</span></div><span class="player-rating">8.6 <i class="bi bi-star-fill"></i></span></div>
          <div class="player-highlight"><div class="player-monogram alt-two">DL</div><div class="player-info"><b>Daniel Lewis</b><span>Defender · #04</span></div><span class="player-rating">8.4 <i class="bi bi-star-fill"></i></span></div>
        </div>
        <div class="panel-card reveal" appReveal>
          <div class="panel-heading"><div><span class="eyebrow">CLUB OPERATIONS</span><h3>Quick access</h3></div><span class="panel-icon"><i class="bi bi-lightning-charge"></i></span></div>
          <div class="quick-grid">
            <a routerLink="/team/transfers"><i class="bi bi-arrow-left-right"></i><b>Transfers</b><small>Track negotiations</small></a>
            <a routerLink="/team/trainings"><i class="bi bi-activity"></i><b>Training</b><small>Plan team sessions</small></a>
            <a routerLink="/team/tournaments"><i class="bi bi-trophy"></i><b>Tournaments</b><small>Competition overview</small></a>
            <a routerLink="/team/buildings"><i class="bi bi-buildings"></i><b>Facilities</b><small>Manage club grounds</small></a>
          </div>
        </div>
      </section>
      <section class="panel-card activity-panel reveal" appReveal>
        <div class="panel-heading"><div><span class="eyebrow">LATEST UPDATES</span><h3>Team activity</h3></div><button class="btn-quiet">View all <i class="bi bi-arrow-right"></i></button></div>
        <div class="activity-row"><span class="activity-icon green"><i class="bi bi-check2-circle"></i></span><div><b>Training session completed</b><small>First team · Main training ground</small></div><time>Today, 10:45</time></div>
        <div class="activity-row"><span class="activity-icon purple"><i class="bi bi-arrow-left-right"></i></span><div><b>Transfer request updated</b><small>Squad planning · Transfer desk</small></div><time>Yesterday</time></div>
        <div class="activity-row"><span class="activity-icon amber"><i class="bi bi-calendar-event"></i></span><div><b>New fixture added</b><small>League · Matchday 14</small></div><time>Dec 02</time></div>
      </section>
      <footer class="team-footer"><span>CLUBHOUSE <b>TEAM OPERATIONS</b></span><span>Designed for the beautiful game <i class="bi bi-heart-fill"></i></span></footer>
    </div>
  `
})
export class TeamDashboardComponent {}