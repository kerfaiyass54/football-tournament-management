import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { SupporterTicketRecord, SupporterWorkspaceApi } from "../../core/supporter-workspace.api";

@Component({
  selector: "app-supporter-tickets",
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="supporter-heading">
      <div>
        <div class="supporter-eyebrow">SUPPORTER SPACE / 04</div>
        <h1>Ticket marketplace<span>.</span></h1>
        <p class="supporter-subtitle">Browse available ticket inventory and submit purchases through the Ticket service.</p>
      </div>
      <span class="supporter-pill">LIVE TICKET INVENTORY</span>
    </section>

    @if (error) { <section class="supporter-card"><p class="supporter-muted mb-0" role="alert">{{ error }}</p></section> }
    @if (success) { <section class="supporter-card"><p class="supporter-success mb-0" role="status">{{ success }}</p></section> }

    <section class="supporter-stats">
      <article class="supporter-stat"><small>AVAILABLE LISTINGS</small><strong>{{ tickets.length }}</strong><em>Returned by Ticket service</em></article>
      <article class="supporter-stat"><small>AVAILABLE SEATS</small><strong>{{ totalAvailable }}</strong><em>Current inventory</em></article>
      <article class="supporter-stat"><small>FILTERED RESULTS</small><strong>{{ filtered.length }}</strong><em>Matching your search</em></article>
    </section>

    <section class="supporter-card mt-4">
      <div class="supporter-card-head">
        <div><h3>Available tickets</h3><p>Ticket details are resolved by the Supporter service</p></div>
        <button class="supporter-btn secondary" type="button" (click)="load()" [disabled]="loading || !!purchasePendingId">Refresh</button>
      </div>
      <div class="supporter-market-tools">
        <input class="form-control" placeholder="Search teams, venue or competition…" [value]="query" (input)="query = $any($event.target).value" />
        <select class="form-select" [value]="category" (change)="category = $any($event.target).value">
          <option value="ALL">All categories</option>
          <option value="Standard">Standard</option>
          <option value="Premium">Premium</option>
          <option value="VIP">VIP</option>
        </select>
      </div>

      @if (loading) { <p class="supporter-muted">Loading ticket inventory…</p> }
      <div class="supporter-ticket-list">
        @for (ticket of filtered; track ticket.id) {
          <article class="supporter-ticket">
            <div class="supporter-ticket-main">
              <div class="supporter-eyebrow">{{ ticket.competition }}</div>
              <h3>{{ ticket.homeTeam }} <span>vs</span> {{ ticket.awayTeam }}</h3>
              <p class="supporter-muted"><i class="bi bi-geo-alt"></i> {{ ticket.venue }} · {{ ticket.date }} · {{ ticket.kickoff }}</p>
              <div class="supporter-ticket-meta">
                <span class="supporter-ticket-tag">{{ ticket.category }}</span>
                <span>{{ ticket.available }} available</span>
              </div>
            </div>
            <div class="supporter-ticket-buy">
              <b>{{ ticket.price }}</b>
              <small>price returned by service</small>
              <label class="supporter-quantity-label">Quantity
                <input type="number" min="1" [max]="ticket.available" [ngModel]="quantities[ticket.id] ?? 1" (ngModelChange)="quantities[ticket.id] = $event" />
              </label>
              <button class="supporter-btn primary" [disabled]="ticket.available <= 0 || purchasePendingId === ticket.id || !supporterId" (click)="purchase(ticket)">
                {{ purchasePendingId === ticket.id ? "Submitting…" : "Purchase" }}
              </button>
            </div>
          </article>
        } @empty {
          @if (!loading) { <div class="supporter-cart-empty"><i class="bi bi-ticket-perforated"></i><p>No tickets available</p><small>Try another search or refresh the inventory.</small></div> }
        }
      </div>
    </section>
  `,
  styleUrl: "./supporter-tickets.component.css",
  styles: [
    ".supporter-market-tools{display:flex;gap:10px;margin:18px 0}.supporter-market-tools .form-control{flex:1;min-width:160px}.supporter-market-tools .form-select{max-width:180px}.supporter-ticket-list{display:grid;gap:12px}.supporter-ticket{display:flex;align-items:center;justify-content:space-between;gap:18px;padding:18px;border:1px solid #293641;border-radius:14px;background:#121d26}.supporter-ticket-main{min-width:0;flex:1}.supporter-ticket-main h3{font-size:17px;font-weight:850;margin:5px 0}.supporter-ticket-main h3 span{color:#8c9aa4;font-size:12px;font-weight:500}.supporter-ticket-main p{font-size:11px;margin:0 0 9px}.supporter-ticket-meta{display:flex;gap:12px;flex-wrap:wrap;color:#aab7bf;font-size:10px}.supporter-ticket-tag{color:#c9f36a}.supporter-ticket-buy{display:grid;justify-items:end;gap:6px;min-width:150px}.supporter-ticket-buy b{font-size:20px}.supporter-ticket-buy small{font-size:9px;color:#82909b}.supporter-quantity-label{display:grid;gap:4px;color:#aab7bf;font-size:10px}.supporter-quantity-label input{width:90px;min-height:34px;padding:5px 8px;border-radius:8px;border:1px solid #40505a;background:#1a2931;color:#fff}.supporter-success{color:#c9f36a}.supporter-cart-empty{text-align:center;padding:25px 10px;color:#aab7bf}.supporter-cart-empty i{font-size:28px;color:#c9f36a}.supporter-cart-empty small{font-size:10px}@media(max-width:650px){.supporter-market-tools{flex-direction:column}.supporter-market-tools .form-select{max-width:none}.supporter-ticket{align-items:flex-start;flex-direction:column}.supporter-ticket-buy{width:100%;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap}}",
  ],
})
export class SupporterTicketsComponent implements OnInit {
  private readonly api = inject(SupporterWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);

  supporterId = "";
  query = "";
  category = "ALL";
  tickets: SupporterTicketRecord[] = [];
  quantities: Record<string, number> = {};
  loading = false;
  purchasePendingId = "";
  error = "";
  success = "";

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      this.supporterId = this.actorIdentity.resolve("supporter", params.get("supporterId"));
      this.load();
    });
  }

  load(): void {
    this.loading = true;
    this.error = "";
    this.api.tickets().subscribe({
      next: (tickets) => {
        this.tickets = tickets ?? [];
        for (const ticket of this.tickets) this.quantities[ticket.id] ??= 1;
        this.loading = false;
      },
      error: () => { this.loading = false; this.error = "Ticket inventory could not be loaded from the Supporter service."; },
    });
  }

  get filtered(): SupporterTicketRecord[] {
    const term = this.query.trim().toLowerCase();
    return this.tickets.filter((ticket) =>
      (!term || `${ticket.homeTeam} ${ticket.awayTeam} ${ticket.venue} ${ticket.competition}`.toLowerCase().includes(term)) &&
      (this.category === "ALL" || ticket.category === this.category),
    );
  }

  get totalAvailable(): number { return this.tickets.reduce((total, ticket) => total + Math.max(0, ticket.available), 0); }

  purchase(ticket: SupporterTicketRecord): void {
    const quantity = Number(this.quantities[ticket.id] ?? 1);
    if (!this.supporterId) { this.error = "No supporter identity is configured. Set supporterId in the actor configuration or pass it in the URL."; return; }
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > ticket.available) { this.error = "Choose a quantity within the available inventory."; return; }
    if (this.purchasePendingId) return;
    this.purchasePendingId = ticket.id;
    this.error = "";
    this.success = "";
    this.api.purchase(this.supporterId, ticket.id, new Date().toISOString().slice(0, 10), quantity).subscribe({
      next: () => {
        this.purchasePendingId = "";
        this.success = `Purchase request submitted for ${quantity} ticket(s) for ${ticket.homeTeam} vs ${ticket.awayTeam}.`;
        this.load();
      },
      error: () => {
        this.purchasePendingId = "";
        this.error = "The ticket purchase was rejected by the Ticket service. Check the latest availability and try again.";
      },
    });
  }
}
