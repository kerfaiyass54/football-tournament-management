import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { OrganizerDialogComponent } from "../../shared/organizer-dialog.component";
import { OrganizerMatch, TicketBatch } from "../../models/organizer.models";
@Component({
  selector: "app-organizer-matches-ticketing",
  standalone: true,
  imports: [FormsModule, OrganizerDialogComponent],
  templateUrl: "./organizer-matches-ticketing.component.html",
  styleUrl: "./organizer-matches-ticketing.component.css",
})
export class OrganizerMatchesTicketingComponent {
  activeTab: "matches" | "tickets" = "matches";
  search = "";
  matchDialog = false;
  ticketDialog = false;
  editing = false;
  editingTicket = false;
  matches: OrganizerMatch[] = [
    {
      id: "MAT-081",
      homeTeam: "Stuttgart United",
      awayTeam: "Riverside FC",
      tournament: "Continental Premier League",
      date: "2026-12-12",
      time: "18:30",
      venue: "Central Arena",
      referee: "Daniel Weber",
      status: "Scheduled",
    },
    {
      id: "MAT-082",
      homeTeam: "Northside Athletic",
      awayTeam: "Old Town FC",
      tournament: "Continental Premier League",
      date: "2026-12-13",
      time: "15:00",
      venue: "North Park",
      referee: "Sofia Laurent",
      status: "Scheduled",
    },
    {
      id: "MAT-076",
      homeTeam: "Riverside FC",
      awayTeam: "East Borough",
      tournament: "Continental Premier League",
      date: "2026-12-06",
      time: "17:00",
      venue: "Riverside Ground",
      referee: "Elena Rossi",
      status: "Completed",
      homeScore: 2,
      awayScore: 1,
    },
  ];
  tickets: TicketBatch[] = [
    {
      id: "TKT-401",
      matchId: "MAT-081",
      category: "Premium",
      price: 48,
      capacity: 800,
      sold: 612,
      status: "On sale",
    },
    {
      id: "TKT-402",
      matchId: "MAT-081",
      category: "General admission",
      price: 22,
      capacity: 4200,
      sold: 3010,
      status: "On sale",
    },
    {
      id: "TKT-403",
      matchId: "MAT-082",
      category: "VIP lounge",
      price: 95,
      capacity: 160,
      sold: 160,
      status: "Sold out",
    },
    {
      id: "TKT-404",
      matchId: "MAT-076",
      category: "Away supporters",
      price: 18,
      capacity: 500,
      sold: 275,
      status: "Paused",
    },
  ];
  matchDraft = this.emptyMatch();
  ticketDraft = this.emptyTicket();
  get filteredMatches() {
    return this.matches.filter((m) =>
      (m.homeTeam + " " + m.awayTeam + " " + m.tournament + " " + m.venue)
        .toLowerCase()
        .includes(this.search.toLowerCase()),
    );
  }
  get filteredTickets() {
    return this.tickets.filter((t) =>
      (t.category + " " + this.matchName(t.matchId))
        .toLowerCase()
        .includes(this.search.toLowerCase()),
    );
  }
  get ticketsSold() {
    return this.tickets.reduce((n, t) => n + t.sold, 0);
  }
  get revenue() {
    return this.tickets.reduce((n, t) => n + t.sold * t.price, 0);
  }
  countMatches(s: string) {
    return this.matches.filter((m) => m.status === s).length;
  }
  matchName(id: string) {
    const m = this.matches.find((x) => x.id === id);
    return m ? m.homeTeam + " vs " + m.awayTeam : id;
  }
  percent(t: TicketBatch) {
    return t.capacity ? Math.round((t.sold / t.capacity) * 100) : 0;
  }
  emptyMatch(): OrganizerMatch {
    return {
      id: "",
      homeTeam: "",
      awayTeam: "",
      tournament: "Continental Premier League",
      date: "2026-12-20",
      time: "18:00",
      venue: "",
      referee: "Unassigned",
      status: "Scheduled",
    };
  }
  emptyTicket(): TicketBatch {
    return {
      id: "",
      matchId: this.matches[0]?.id || "",
      category: "General admission",
      price: 20,
      capacity: 1000,
      sold: 0,
      status: "On sale",
    };
  }
  createMatch() {
    this.editing = false;
    this.matchDraft = this.emptyMatch();
    this.matchDialog = true;
  }
  editMatch(m: OrganizerMatch) {
    this.editing = true;
    this.matchDraft = { ...m };
    this.matchDialog = true;
  }
  saveMatch() {
    if (!this.matchDraft.homeTeam.trim() || !this.matchDraft.awayTeam.trim())
      return;
    if (this.editing)
      this.matches = this.matches.map((m) =>
        m.id === this.matchDraft.id ? { ...this.matchDraft } : m,
      );
    else
      this.matches = [
        { ...this.matchDraft, id: "MAT-" + String(Date.now()).slice(-4) },
        ...this.matches,
      ];
    this.matchDialog = false;
  }
  advance(m: OrganizerMatch) {
    const order: OrganizerMatch["status"][] = [
      "Scheduled",
      "Live",
      "Completed",
    ];
    const next = order.indexOf(m.status);
    if (next >= 0 && next < 2)
      this.matches = this.matches.map((x) =>
        x.id === m.id ? { ...x, status: order[next + 1] } : x,
      );
  }
  createTicket() {
    this.editingTicket = false;
    this.ticketDraft = this.emptyTicket();
    this.ticketDialog = true;
  }
  editTicket(t: TicketBatch) {
    this.editingTicket = true;
    this.ticketDraft = { ...t };
    this.ticketDialog = true;
  }
  saveTicket() {
    if (
      !this.ticketDraft.category.trim() ||
      this.ticketDraft.sold > this.ticketDraft.capacity
    )
      return;
    if (this.editingTicket)
      this.tickets = this.tickets.map((t) =>
        t.id === this.ticketDraft.id ? { ...this.ticketDraft } : t,
      );
    else
      this.tickets = [
        { ...this.ticketDraft, id: "TKT-" + String(Date.now()).slice(-4) },
        ...this.tickets,
      ];
    this.ticketDialog = false;
  }
  toggleTicket(t: TicketBatch) {
    this.tickets = this.tickets.map((x) =>
      x.id === t.id
        ? { ...x, status: x.status === "On sale" ? "Paused" : "On sale" }
        : x,
    );
  }
}
