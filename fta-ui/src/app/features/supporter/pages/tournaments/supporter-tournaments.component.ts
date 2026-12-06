import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { SupporterTournamentRecord, SupporterWorkspaceApi } from "../../core/supporter-workspace.api";

@Component({
  selector: "app-supporter-tournaments",
  standalone: true,
  imports: [CommonModule],
  template: `
    <section class="supporter-heading">
      <div>
        <div class="supporter-eyebrow">SUPPORTER SPACE / 02</div>
        <h1>Tournaments<span>.</span></h1>
        <p class="supporter-subtitle">Competition details returned by the Tournament service.</p>
      </div>
      <span class="supporter-pill">LIVE COMPETITION DIRECTORY</span>
    </section>

    @if (error) { <section class="supporter-card"><p class="supporter-muted mb-0" role="alert">{{ error }}</p></section> }
    <section class="supporter-stats">
      <article class="supporter-stat"><small>COMPETITIONS</small><strong>{{ items.length }}</strong><em>Returned by the backend</em></article>
      <article class="supporter-stat"><small>ONGOING</small><strong>{{ count("ONGOING") }}</strong><em>Currently in progress</em></article>
      <article class="supporter-stat"><small>UPCOMING</small><strong>{{ count("UPCOMING") }}</strong><em>Not started yet</em></article>
      <article class="supporter-stat"><small>COMPLETED</small><strong>{{ count("COMPLETED") }}</strong><em>Finished competitions</em></article>
    </section>

    <section class="supporter-card mt-4">
      <div class="supporter-card-head">
        <div><h3>Competition center</h3><p>Browse current tournament records</p></div>
        <select class="form-select" style="max-width:180px" [value]="filter" (change)="filter = $any($event.target).value">
          <option value="ALL">All statuses</option>
          <option value="UPCOMING">Upcoming</option>
          <option value="ONGOING">Ongoing</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>
      @if (loading) { <p class="supporter-muted">Loading competitions…</p> }
      <div class="supporter-tournament-grid">
        @for (tournament of filtered; track tournament.id) {
          <article class="supporter-tournament">
            <div class="supporter-tournament-top">
              <span class="supporter-pill">{{ label(tournament.status) }}</span>
              <span class="supporter-muted small">{{ label(tournament.format) }}</span>
            </div>
            <div class="supporter-trophy"><i class="bi bi-trophy-fill"></i></div>
            <h3>{{ tournament.name }}</h3>
            <div class="supporter-tournament-meta">
              <span><small>TEAMS</small><b>{{ tournament.teamCount }}</b></span>
              <span><small>START</small><b>{{ tournament.dateStart || "Not set" }}</b></span>
              <span><small>END</small><b>{{ tournament.dateEnd || "Not set" }}</b></span>
            </div>
            <p class="supporter-muted mb-0"><i class="bi bi-person-badge"></i> {{ tournament.organizerName || "Organizer unavailable" }}</p>
          </article>
        } @empty {
          @if (!loading) { <p class="supporter-muted">No competitions match this filter.</p> }
        }
      </div>
    </section>
  `,
  styleUrl: "./supporter-tournaments.component.css",
  styles: [
    ".supporter-tournament-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:15px}.supporter-tournament{background:#121d26;border:1px solid #293641;border-radius:15px;padding:18px}.supporter-tournament-top{display:flex;justify-content:space-between;align-items:center}.supporter-trophy{width:44px;height:44px;border-radius:13px;background:#283a28;color:#c9f36a;display:grid;place-items:center;font-size:19px;margin:17px 0 12px}.supporter-tournament h3{font-size:17px;font-weight:800}.supporter-tournament-meta{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;border-top:1px solid #2a3741;border-bottom:1px solid #2a3741;padding:13px 0;margin:15px 0}.supporter-tournament-meta small{display:block;color:#81909b;font-size:8px;letter-spacing:.1em}.supporter-tournament-meta b{display:block;font-size:11px;margin-top:5px}.supporter-follow-row{display:flex;align-items:center;justify-content:space-between;padding:13px 0;border-bottom:1px solid #293641}",
  ],
})
export class SupporterTournamentsComponent implements OnInit {
  private readonly api = inject(SupporterWorkspaceApi);
  filter = "ALL";
  items: SupporterTournamentRecord[] = [];
  loading = false;
  error = "";

  ngOnInit(): void {
    this.loading = true;
    this.api.tournamentDetails().subscribe({
      next: (items) => { this.items = items ?? []; this.loading = false; },
      error: () => { this.loading = false; this.error = "The Supporter service could not load tournament details."; },
    });
  }

  get filtered(): SupporterTournamentRecord[] {
    return this.filter === "ALL" ? this.items : this.items.filter((item) => item.status === this.filter);
  }

  count(status: string): number { return this.items.filter((item) => item.status === status).length; }

  label(value: string): string {
    return (value ?? "UNKNOWN").split("_").map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()).join(" ");
  }
}
