import { Component } from "@angular/core";
import { SupporterTeam, SupporterPlayer } from "../../shared/supporter.models";
@Component({
  selector: "app-supporter-teams",
  standalone: true,
  template:
    '<section class="supporter-heading"><div><div class="supporter-eyebrow">SUPPORTER SPACE / 03</div><h1>Teams & players<span>.</span></h1><p class="supporter-subtitle">Discover clubs, explore their squads and follow the players you rate.</p></div><span class="supporter-pill">CLUB DIRECTORY</span></section><div class="supporter-directory-tools"><input class="form-control" placeholder="Search teams or cities..." (input)="query=$any($event.target).value"><select class="form-select" (change)="league=$any($event.target).value"><option>All leagues</option><option>Premier Division</option><option>National League</option><option>Regional League</option></select></div><div class="supporter-team-layout"><section class="supporter-card"><div class="supporter-card-head"><div><h3>Clubs</h3><p>{{filteredTeams.length}} clubs found</p></div></div>@for(t of filteredTeams;track t.id){<button class="supporter-team-choice" [class.selected]="selected?.id===t.id" (click)="select(t)"><span class="supporter-team-crest">{{t.shortName}}</span><span class="text-start flex-grow-1"><b>{{t.name}}</b><small class="d-block supporter-muted">{{t.city}} · {{t.league}}</small></span><span class="supporter-team-rank">#{{t.position}}</span></button>}@empty{<p class="supporter-muted">No clubs match your search.</p>}</section><section class="supporter-card">@if(selected){<div class="supporter-club-hero"><div class="supporter-team-crest large">{{selected.shortName}}</div><div><div class="supporter-eyebrow">{{selected.league}}</div><h2>{{selected.name}}</h2><p class="supporter-muted mb-0">{{selected.city}} · Founded {{selected.founded}}</p></div></div><div class="supporter-club-stats"><span><small>LEAGUE POSITION</small><b>#{{selected.position}}</b></span><span><small>POINTS</small><b>{{selected.points}}</b></span><span><small>SQUAD SIZE</small><b>{{selected.players.length}}</b></span></div><div class="supporter-card-head mt-4"><div><h3>First-team squad</h3><p>Player profiles and season contribution</p></div><input class="form-control" style="max-width:180px" placeholder="Find player..." (input)="playerQuery=$any($event.target).value"></div><div class="table-responsive"><table class="table supporter-table"><thead><tr><th>PLAYER</th><th>POSITION</th><th>AGE</th><th>APPS</th><th>G</th><th>A</th><th></th></tr></thead><tbody>@for(p of filteredPlayers;track p.id){<tr><td><b><span class="supporter-shirt">{{p.number}}</span>{{p.name}}</b><small class="d-block supporter-muted">{{p.nationality}}</small></td><td>{{p.position}}</td><td>{{p.age}}</td><td>{{p.appearances}}</td><td>{{p.goals}}</td><td>{{p.assists}}</td><td><button class="supporter-btn secondary btn-sm" (click)="selectedPlayer=p">View</button></td></tr>}</tbody></table></div>@if(selectedPlayer){<div class="supporter-player-detail"><button class="supporter-close" (click)="selectedPlayer=null">×</button><div class="supporter-eyebrow">PLAYER PROFILE</div><h3>{{selectedPlayer.name}}</h3><p class="supporter-muted">{{selectedPlayer.position}} · #{{selectedPlayer.number}} · {{selectedPlayer.nationality}}</p><div class="supporter-player-numbers"><span><b>{{selectedPlayer.appearances}}</b><small>Apps</small></span><span><b>{{selectedPlayer.goals}}</b><small>Goals</small></span><span><b>{{selectedPlayer.assists}}</b><small>Assists</small></span></div></div>} }@else{<p class="supporter-muted">Choose a club to explore its squad.</p>}</section></div>',
  styleUrl: "./supporter-teams.component.css",
  styles: [
    ".supporter-directory-tools{display:flex;gap:12px;margin:20px 0}.supporter-directory-tools .form-control{max-width:420px}.supporter-directory-tools .form-select{max-width:220px}.supporter-team-layout{display:grid;grid-template-columns:minmax(250px,.75fr) minmax(0,1.6fr);gap:18px}.supporter-team-choice{display:flex;align-items:center;gap:12px;width:100%;padding:12px 9px;border:0;border-bottom:1px solid #293641;background:transparent;color:#eaf0f3;text-align:left;border-radius:8px}.supporter-team-choice.selected{background:#1c2a2d;box-shadow:inset 2px 0 #c9f36a}.supporter-team-crest{width:42px;height:42px;flex-shrink:0;border-radius:13px;background:#293b30;color:#c9f36a;display:grid;place-items:center;font-weight:900;font-size:12px}.supporter-team-crest.large{width:60px;height:60px;font-size:17px}.supporter-team-rank{color:#c9f36a;font-weight:800}.supporter-club-hero{display:flex;align-items:center;gap:15px}.supporter-club-hero h2{font-size:23px;font-weight:900;margin:4px 0}.supporter-club-stats{display:grid;grid-template-columns:repeat(3,1fr);margin:20px 0;padding:14px 0;border-top:1px solid #293641;border-bottom:1px solid #293641}.supporter-club-stats small,.supporter-player-numbers small{display:block;color:#81909b;font-size:9px}.supporter-club-stats b{font-size:18px}.supporter-table{color:#eaf0f3;font-size:12px}.supporter-table th{font-size:9px;color:#82909b;letter-spacing:.1em}.supporter-shirt{display:inline-grid;place-items:center;width:25px;height:25px;border-radius:7px;background:#293b30;color:#c9f36a;margin-right:8px}.supporter-player-detail{position:relative;margin-top:18px;padding:17px;border-radius:13px;background:#17242c;border:1px solid #33434d}.supporter-close{position:absolute;right:12px;top:8px;border:0;background:transparent;color:#fff;font-size:23px}.supporter-player-numbers{display:flex;gap:28px}.supporter-player-numbers b{font-size:20px;display:block;color:#c9f36a}@media(max-width:950px){.supporter-team-layout{grid-template-columns:1fr}}@media(max-width:600px){.supporter-directory-tools{flex-direction:column}.supporter-directory-tools .form-control,.supporter-directory-tools .form-select{max-width:none}}",
  ],
})
export class SupporterTeamsComponent {
  query = "";
  league = "All leagues";
  playerQuery = "";
  selectedPlayer: SupporterPlayer | null = null;
  teams: SupporterTeam[] = [
    {
      id: "T01",
      name: "Stuttgart United",
      shortName: "SU",
      city: "Stuttgart",
      founded: 1893,
      league: "Premier Division",
      position: 2,
      points: 34,
      players: [
        {
          id: "P1",
          name: "Leon Weber",
          number: 9,
          position: "Forward",
          age: 25,
          nationality: "German",
          appearances: 17,
          goals: 11,
          assists: 4,
        },
        {
          id: "P2",
          name: "Marco Silva",
          number: 10,
          position: "Attacking Midfielder",
          age: 27,
          nationality: "Portuguese",
          appearances: 16,
          goals: 6,
          assists: 8,
        },
        {
          id: "P3",
          name: "Noah Fischer",
          number: 4,
          position: "Defender",
          age: 23,
          nationality: "German",
          appearances: 18,
          goals: 1,
          assists: 2,
        },
        {
          id: "P4",
          name: "Elias Novak",
          number: 1,
          position: "Goalkeeper",
          age: 29,
          nationality: "Czech",
          appearances: 18,
          goals: 0,
          assists: 0,
        },
      ],
    },
    {
      id: "T02",
      name: "Rhein City FC",
      shortName: "RC",
      city: "Cologne",
      founded: 1902,
      league: "Premier Division",
      position: 1,
      points: 38,
      players: [
        {
          id: "P5",
          name: "Jonas Brandt",
          number: 11,
          position: "Forward",
          age: 26,
          nationality: "German",
          appearances: 18,
          goals: 13,
          assists: 3,
        },
        {
          id: "P6",
          name: "Samir Haddad",
          number: 8,
          position: "Midfielder",
          age: 24,
          nationality: "French",
          appearances: 17,
          goals: 4,
          assists: 7,
        },
      ],
    },
    {
      id: "T03",
      name: "Bavaria Athletic",
      shortName: "BA",
      city: "Munich",
      founded: 1900,
      league: "National League",
      position: 3,
      points: 29,
      players: [
        {
          id: "P7",
          name: "Felix Hartmann",
          number: 7,
          position: "Winger",
          age: 22,
          nationality: "German",
          appearances: 15,
          goals: 5,
          assists: 6,
        },
      ],
    },
  ];
  selected: SupporterTeam | null = this.teams[0];
  get filteredTeams() {
    return this.teams.filter(
      (t) =>
        (t.name.toLowerCase().includes(this.query.toLowerCase()) ||
          t.city.toLowerCase().includes(this.query.toLowerCase())) &&
        (this.league === "All leagues" || t.league === this.league),
    );
  }
  get filteredPlayers() {
    return (this.selected?.players ?? []).filter(
      (p) =>
        p.name.toLowerCase().includes(this.playerQuery.toLowerCase()) ||
        p.position.toLowerCase().includes(this.playerQuery.toLowerCase()),
    );
  }
  select(t: SupporterTeam) {
    this.selected = t;
    this.playerQuery = "";
    this.selectedPlayer = null;
  }
}
