import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
 selector:'app-player-shell', standalone:true, imports:[RouterOutlet,RouterLink,RouterLinkActive],
 template:`
 <div class="player-shell">
  <header class="player-topbar"><a class="player-brand" routerLink="/player"><span class="player-mark">P</span><span>TOUCHLINE <small>PLAYER HUB</small></span></a><div class="player-top-meta"><span class="player-season">SEASON 26/27</span><span class="player-avatar">AM</span></div></header>
  <div class="player-layout"><aside class="player-sidebar"><div class="player-nav-label">PLAYER SPACE</div><nav>
   <a routerLink="/player/details" routerLinkActive="active"><i class="bi bi-person-badge"></i> Details</a>
   <a routerLink="/player/transfers" routerLinkActive="active"><i class="bi bi-arrow-left-right"></i> Transfers</a>
   <a routerLink="/player/contracts" routerLinkActive="active"><i class="bi bi-file-earmark-text"></i> Contracts</a>
   <a routerLink="/player/training" routerLinkActive="active"><i class="bi bi-activity"></i> Training sessions</a>
   <a routerLink="/player/performance" routerLinkActive="active"><i class="bi bi-graph-up-arrow"></i> Performance</a>
   <a routerLink="/player/calendar" routerLinkActive="active"><i class="bi bi-calendar3"></i> Calendar</a>
  </nav><div class="player-sidebar-note"><span class="player-live-dot"></span> Season workspace <small>All your football activity in one place</small></div></aside>
  <main class="player-main"><router-outlet /></main></div>
 </div>`,
 styles:[`
 :host{display:block;min-height:100vh;background:#0b1118;color:#edf2f5}
 .player-shell{min-height:100vh;background:radial-gradient(ellipse at 82% 0%,rgba(173,220,82,.07),transparent 30%),#0b1118}
 .player-topbar{height:76px;border-bottom:1px solid #25313c;display:flex;align-items:center;justify-content:space-between;padding:0 34px;background:rgba(13,20,28,.94);position:sticky;top:0;z-index:20}
 .player-brand{display:flex;align-items:center;gap:12px;color:#f5f7f8;text-decoration:none;font-weight:900;letter-spacing:.13em;font-size:13px}.player-brand small{display:block;color:#82909b;font-size:9px;letter-spacing:.19em;margin-top:3px}
 .player-mark{width:37px;height:37px;display:grid;place-items:center;border-radius:12px;background:#c9f36a;color:#14200d;font-size:19px;font-weight:950}
 .player-top-meta{display:flex;align-items:center;gap:18px}.player-season{border:1px solid #34424e;border-radius:30px;padding:8px 13px;color:#b8c2c9;font-size:10px;letter-spacing:.1em}
 .player-avatar{width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:#263542;color:#d4f18e;font-size:11px;font-weight:800}
 .player-layout{display:grid;grid-template-columns:244px minmax(0,1fr);min-height:calc(100vh - 76px)}
 .player-sidebar{border-right:1px solid #25313c;padding:30px 17px;display:flex;flex-direction:column;min-height:calc(100vh - 76px)}
 .player-nav-label{font-size:9px;color:#75838f;letter-spacing:.18em;font-weight:800;padding:0 13px 15px}
 .player-sidebar nav{display:grid;gap:6px}.player-sidebar nav a{padding:12px 13px;border-radius:10px;color:#9eabb5;text-decoration:none;font-size:13px;display:flex;align-items:center;gap:12px;transition:.2s}
 .player-sidebar nav a i{font-size:16px}.player-sidebar nav a:hover,.player-sidebar nav a.active{background:#1b2830;color:#d1f27d}.player-sidebar nav a.active{box-shadow:inset 2px 0 #c9f36a}
 .player-sidebar-note{margin-top:auto;border:1px solid #293641;border-radius:13px;padding:14px;color:#c5d0d6;font-size:11px}.player-sidebar-note small{display:block;color:#82909b;line-height:1.5;margin-top:7px}.player-live-dot{display:inline-block;width:7px;height:7px;background:#c9f36a;border-radius:50%;margin-right:7px;box-shadow:0 0 12px #c9f36a}
 .player-main{padding:36px clamp(20px,4vw,58px);max-width:1600px;width:100%;margin:0 auto}
 @media(max-width:850px){.player-layout{grid-template-columns:1fr}.player-sidebar{min-height:unset;border-right:0;border-bottom:1px solid #25313c;padding:14px}.player-sidebar nav{display:flex;overflow:auto}.player-sidebar nav a{white-space:nowrap}.player-sidebar-note,.player-nav-label{display:none}.player-main{padding:25px 18px}.player-topbar{padding:0 18px}}
 `]
})
export class PlayerShellComponent {}
