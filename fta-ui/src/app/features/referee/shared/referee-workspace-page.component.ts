import { Component } from "@angular/core";
import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
@Component({
  selector: "app-referee-workspace-page",
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: ` <div class="team-page">
    <section class="page-heading">
      <div>
        <div class="eyebrow">
          <span class="eyebrow-line"></span> {{ data.eyebrow }}
        </div>
        <h1>{{ data.title }}<span>.</span></h1>
        <p class="page-subtitle">{{ data.description }}</p>
      </div>
      <div class="heading-actions">
        <span class="status-pill status-completed"
          ><i class="bi bi-shield-check me-1"></i> Official workspace</span
        >
      </div>
    </section>
    @if (data.profile) {
      <section class="hero-match" style="margin-bottom:18px">
        <div class="hero-noise"></div>
        <div class="hero-match-copy">
          <span class="match-kicker"
            ><i class="bi bi-patch-check"></i> VERIFIED OFFICIAL PROFILE</span
          >
          <h2>
            {{ data.profile.name }}<br /><span>{{ data.profile.grade }}</span>
          </h2>
          <p>{{ data.profile.summary }}</p>
          <div class="match-meta">
            <span><i class="bi bi-geo-alt"></i>{{ data.profile.location }}</span
            ><span
              ><i class="bi bi-calendar3"></i
              >{{ data.profile.experience }}</span
            ><span
              ><i class="bi bi-check-circle"></i>{{ data.profile.status }}</span
            >
          </div>
        </div>
        <div class="match-versus">
          <div class="versus-team">
            <span class="versus-crest"><i class="bi bi-whistle"></i></span
            ><b>LICENSED</b>
          </div>
          <span class="versus-label">·</span>
          <div class="versus-team opponent">
            <span class="versus-crest"><i class="bi bi-trophy"></i></span
            ><b>OFFICIAL</b>
          </div>
        </div>
      </section>
    }
    <section class="stats-grid">
      @for (metric of data.metrics; track metric.label) {
        <article class="stat-card">
          <div class="stat-top">
            {{ metric.label }}
            <span class="stat-icon lime"
              ><i class="bi" [ngClass]="metric.icon"></i
            ></span>
          </div>
          <strong>{{ metric.value }}</strong
          ><small>{{ metric.note }}</small>
        </article>
      }
    </section>
    @if (data.profile) {
      <section class="panel-card">
        <div class="panel-heading">
          <div>
            <span class="eyebrow">PERSONAL INFORMATION</span>
            <h3>Official credentials</h3>
          </div>
          <span class="subtle-count">Profile overview</span>
        </div>
        <div class="detail-grid">
          @for (field of data.profile.fields; track field.label) {
            <div class="detail-tile">
              <small>{{ field.label }}</small
              ><b>{{ field.value }}</b>
            </div>
          }
        </div>
      </section>
    }
    @if (data.columns?.length) {
      <section class="panel-card">
        <div class="panel-heading">
          <div>
            <span class="eyebrow">{{ data.tableEyebrow }}</span>
            <h3>{{ data.tableTitle }}</h3>
          </div>
          <span class="subtle-count">{{ filtered.length }} records</span>
        </div>
        <div class="section-toolbar">
          <div class="toolbar-filters">
            <input
              class="filter-control filter-search"
              placeholder="Search records..."
              [(ngModel)]="search"
            /><select class="filter-control" [(ngModel)]="statusFilter">
              <option value="All">All statuses</option>
              @for (s of statuses; track s) {
                <option [value]="s">{{ s }}</option>
              }
            </select>
          </div>
          <button class="btn-quiet" (click)="search = ''; statusFilter = 'All'">
            Reset filters
          </button>
        </div>
        <div class="table-responsive">
          <table class="team-table">
            <thead>
              <tr>
                @for (col of data.columns; track col) {
                  <th>{{ col }}</th>
                }
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              @for (row of filtered; track $index) {
                <tr>
                  @for (cell of row.cells; track $index) {
                    <td>{{ cell }}</td>
                  }
                  <td>
                    <button
                      class="row-action"
                      (click)="select(row)"
                      [attr.aria-label]="'View ' + row.cells[0]"
                    >
                      <i class="bi bi-arrow-up-right"></i>
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td
                    [attr.colspan]="data.columns.length + 1"
                    class="empty-state"
                  >
                    No records match your filters.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        </div>
        @if (selected) {
          <div class="inline-feedback">
            <i class="bi bi-info-circle"></i> Selected:
            <b>{{ selected.cells[0] }}</b> — {{ selected.detail }}
          </div>
        }
      </section>
    }
  </div>`,
  styleUrl: "./referee-workspace-page.component.css",
})
export class RefereeWorkspacePageComponent {
  data: any;
  search = "";
  statusFilter = "All";
  selected: any = null;
  constructor(route: ActivatedRoute) {
    this.data = route.snapshot.data;
  }
  get statuses(): string[] {
    return [
      ...new Set<string>(
        (this.data.rows || [])
          .map((r: any): string => r.status)
          .filter((status: string) => Boolean(status)),
      ),
    ];
  }
  get filtered(): any[] {
    return (this.data.rows || []).filter((r: any) => {
      const text = r.cells.join(" ").toLowerCase();
      return (
        text.includes(this.search.toLowerCase()) &&
        (this.statusFilter === "All" || r.status === this.statusFilter)
      );
    });
  }
  select(row: any): void {
    this.selected = row;
  }
}
