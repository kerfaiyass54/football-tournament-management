import { Component } from "@angular/core";
import { SupporterTournament } from "../../shared/supporter.models";

@Component({
  selector: "app-supporter-tournaments",
  standalone: true,
  template: `
    <section class="supporter-heading">
      <div>
        <div class="supporter-eyebrow">SUPPORTER SPACE / 02</div>
        <h1>Tournaments<span>.</span></h1>
        <p class="supporter-subtitle">
          Explore competitions, follow the race and keep up with every stage.
        </p>
      </div>
      <span class="supporter-pill">2026 / 27 SEASON</span>
    </section>
    <section class="supporter-stats">
      <article class="supporter-stat">
        <small>COMPETITIONS</small><strong>{{ items.length }}</strong
        ><em>Across the season</em>
      </article>
      <article class="supporter-stat">
        <small>LIVE NOW</small><strong>{{ count("Live") }}</strong
        ><em>Currently running</em>
      </article>
      <article class="supporter-stat">
        <small>UPCOMING</small><strong>{{ count("Upcoming") }}</strong
        ><em>Registration and fixtures ahead</em>
      </article>
      <article class="supporter-stat">
        <small>FOLLOWING</small><strong>{{ following.length }}</strong
        ><em>Your followed competitions</em>
      </article>
    </section>
    <section class="supporter-card mt-4">
      <div class="supporter-card-head">
        <div>
          <h3>Competition center</h3>
          <p>Browse tournaments and follow your favorites</p>
        </div>
        <select
          class="form-select"
          style="max-width:170px"
          (change)="filter = $any($event.target).value"
        >
          <option>All</option>
          <option>Live</option>
          <option>Upcoming</option>
          <option>Completed</option>
        </select>
      </div>
      <div class="supporter-tournament-grid">
        @for (t of filtered; track t.id) {
          <article class="supporter-tournament">
            <div class="supporter-tournament-top">
              <span class="supporter-pill">{{ t.status }}</span><span
                class="supporter-muted small"
                >{{ t.season }}</span
              >
            </div>
            <div class="supporter-trophy">
              <i class="bi bi-trophy-fill"></i>
            </div>
            <h3>{{ t.name }}</h3>
            <p class="supporter-muted">
              <i class="bi bi-geo-alt"></i> {{ t.location }}
            </p>
            <div class="supporter-tournament-meta">
              <span
                ><small>TEAMS</small><b>{{ t.teams }}</b></span
              >
              <span
                ><small>DATES</small
                ><b>{{ t.startDate }} – {{ t.endDate }}</b></span
              >
              <span
                ><small>PRIZE</small><b>{{ t.prize }}</b></span
              >
            </div>
            <button
              class="supporter-btn"
              [class.primary]="isFollowing(t.id)"
              (click)="toggle(t.id)"
            >
              {{ isFollowing(t.id) ? "Following ✓" : "Follow tournament" }}
            </button>
          </article>
        } @empty {
          <p class="supporter-muted">No competitions match this filter.</p>
        }
      </div>
    </section>
    <section class="supporter-card mt-4">
      <div class="supporter-card-head">
        <div>
          <h3>My followed tournaments</h3>
          <p>Competitions saved to your supporter feed</p>
        </div>
      </div>
      @for (t of followed; track t.id) {
        <div class="supporter-follow-row">
          <div>
            <b>{{ t.name }}</b><small class="d-block supporter-muted"
              >{{ t.location }} · {{ t.season }}</small
            >
          </div>
          <span class="supporter-pill">{{ t.status }}</span>
        </div>
      } @empty {
        <p class="supporter-muted">Follow a tournament to see it here.</p>
      }
    </section>
  `,
  styleUrl: "./supporter-tournaments.component.css",
  styles: [
    ".supporter-tournament-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:15px}.supporter-tournament{background:#121d26;border:1px solid #293641;border-radius:15px;padding:18px}.supporter-tournament-top{display:flex;justify-content:space-between;align-items:center}.supporter-trophy{width:44px;height:44px;border-radius:13px;background:#283a28;color:#c9f36a;display:grid;place-items:center;font-size:19px;margin:17px 0 12px}.supporter-tournament h3{font-size:17px;font-weight:800}.supporter-tournament-meta{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;border-top:1px solid #2a3741;border-bottom:1px solid #2a3741;padding:13px 0;margin:15px 0}.supporter-tournament-meta small{display:block;color:#81909b;font-size:8px;letter-spacing:.1em}.supporter-tournament-meta b{display:block;font-size:11px;margin-top:5px}.supporter-follow-row{display:flex;align-items:center;justify-content:space-between;padding:13px 0;border-bottom:1px solid #293641}",
  ],
})
export class SupporterTournamentsComponent {
  filter = "All";
  following: string[] = ["CUP-26"];
  items: SupporterTournament[] = [
    {
      id: "CUP-26",
      name: "Continental Champions Cup",
      season: "2026 / 27",
      location: "Central Europe",
      startDate: "Aug 2026",
      endDate: "May 2027",
      teams: 32,
      status: "Live",
      prize: "€8.5M",
    },
    {
      id: "LEAGUE-1",
      name: "National Premier League",
      season: "2026 / 27",
      location: "Germany",
      startDate: "Jul 2026",
      endDate: "May 2027",
      teams: 18,
      status: "Live",
      prize: "€3.2M",
    },
    {
      id: "CUP-27",
      name: "Winter Invitational",
      season: "2026 / 27",
      location: "Stuttgart, Germany",
      startDate: "Jan 2027",
      endDate: "Feb 2027",
      teams: 16,
      status: "Upcoming",
      prize: "€750K",
    },
    {
      id: "YOUTH-27",
      name: "Future Stars Championship",
      season: "2027",
      location: "Munich, Germany",
      startDate: "Mar 2027",
      endDate: "Jun 2027",
      teams: 24,
      status: "Upcoming",
      prize: "€300K",
    },
    {
      id: "SUPER-26",
      name: "Summer Super Cup",
      season: "2026",
      location: "Berlin, Germany",
      startDate: "Jul 2026",
      endDate: "Aug 2026",
      teams: 8,
      status: "Completed",
      prize: "€500K",
    },
  ];

  get filtered(): SupporterTournament[] {
    return this.filter === "All"
      ? this.items
      : this.items.filter((tournament) => tournament.status === this.filter);
  }

  get followed(): SupporterTournament[] {
    return this.items.filter((tournament) =>
      this.following.includes(tournament.id),
    );
  }

  count(status: string): number {
    return this.items.filter((tournament) => tournament.status === status)
      .length;
  }

  isFollowing(id: string): boolean {
    return this.following.includes(id);
  }

  toggle(id: string): void {
    this.following = this.isFollowing(id)
      ? this.following.filter((followingId) => followingId !== id)
      : [...this.following, id];
  }
}
