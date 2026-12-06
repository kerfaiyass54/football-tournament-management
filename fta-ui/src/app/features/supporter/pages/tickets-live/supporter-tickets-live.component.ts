import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { FormsModule } from "@angular/forms";
import { SupporterTicketRecord, SupporterWorkspaceApi } from "../../core/supporter-workspace.api";

@Component({
  selector: "app-supporter-tickets-live",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./supporter-tickets-live.component.html",
  styleUrl: "./supporter-tickets-live.component.css",
})
export class SupporterTicketsLiveComponent implements OnInit {
  private readonly api = inject(SupporterWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);
  private readonly actorIdentity = inject(ActorIdentityService);
  supporterId = "";
  tickets: SupporterTicketRecord[] = [];
  quantities: Record<string, number> = {};
  loading = false;
  purchasingId = "";
  error = "";
  success = "";
  query = "";
  ngOnInit(): void {
    this.supporterId = this.actorIdentity.resolve("supporter", this.route.snapshot.queryParamMap.get("supporterId")) ?? "";
    if (!this.supporterId) { this.error = "Open ticketing from your supporter profile to view your available tickets."; return; }
    this.load();
  }
  load(): void {
    this.loading = true; this.error = "";
    this.api.tickets().subscribe({
      next: (items) => { this.tickets = items ?? []; for (const ticket of this.tickets) this.quantities[ticket.id] ??= 1; this.loading = false; },
      error: () => { this.loading = false; this.error = "Ticket inventory could not be loaded."; },
    });
  }
  get filtered(): SupporterTicketRecord[] {
    const term = this.query.trim().toLowerCase();
    return this.tickets.filter((ticket) => !term || `${ticket.homeTeam} ${ticket.awayTeam} ${ticket.competition} ${ticket.venue}`.toLowerCase().includes(term));
  }
  buy(ticket: SupporterTicketRecord): void {
    const quantity = this.quantities[ticket.id] ?? 1;
    if (!this.supporterId || quantity < 1 || quantity > ticket.available || this.purchasingId) return;
    this.purchasingId = ticket.id; this.error = ""; this.success = "";
    this.api.purchase(this.supporterId, ticket.id, new Date().toISOString().slice(0, 10), quantity).subscribe({
      next: () => { this.purchasingId = ""; this.success = `Purchase completed for ${ticket.homeTeam} vs ${ticket.awayTeam}.`; this.load(); },
      error: () => { this.purchasingId = ""; this.error = "Purchase failed. Ticket availability may have changed; refresh and try again."; },
    });
  }
}
