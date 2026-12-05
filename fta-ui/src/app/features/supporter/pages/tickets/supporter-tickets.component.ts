import { Component } from "@angular/core";
import { SupporterTicket } from "../../shared/supporter.models";
@Component({
  selector: "app-supporter-tickets",
  standalone: true,
  template:
    '<section class="supporter-heading"><div><div class="supporter-eyebrow">SUPPORTER SPACE / 04</div><h1>Ticket marketplace<span>.</span></h1><p class="supporter-subtitle">Find your next matchday, choose your seat and review your order.</p></div><span class="supporter-pill">SECURE CHECKOUT PREVIEW</span></section><section class="supporter-stats"><article class="supporter-stat"><small>AVAILABLE MATCHES</small><strong>{{tickets.length}}</strong><em>Upcoming fixtures</em></article><article class="supporter-stat"><small>PRICE FROM</small><strong>€{{lowestPrice}}</strong><em>Standard admission</em></article><article class="supporter-stat"><small>IN YOUR CART</small><strong>{{cartCount}}</strong><em>Selected tickets</em></article><article class="supporter-stat"><small>CART TOTAL</small><strong>€{{cartTotal}}</strong><em>Before checkout</em></article></section><div class="supporter-market-layout"><section><div class="supporter-market-tools"><input class="form-control" placeholder="Search teams, venue or competition..." (input)="query=$any($event.target).value"><select class="form-select" (change)="category=$any($event.target).value"><option>All categories</option><option>Standard</option><option>Premium</option><option>VIP</option></select><select class="form-select" (change)="sort=$any($event.target).value"><option value="date">Soonest</option><option value="price">Lowest price</option></select></div>@for(t of filtered;track t.id){<article class="supporter-ticket"><div class="supporter-ticket-date"><b>{{day(t.date)}}</b><small>{{month(t.date)}}</small></div><div class="supporter-ticket-main"><div class="supporter-eyebrow">{{t.competition}}</div><h3>{{t.homeTeam}} <span>vs</span> {{t.awayTeam}}</h3><p class="supporter-muted"><i class="bi bi-geo-alt"></i> {{t.venue}} · {{t.date}} · {{t.kickoff}}</p><div class="supporter-ticket-meta"><span>{{t.section}} · Seat {{t.seat}}</span><span class="supporter-ticket-tag">{{t.category}}</span><span>{{t.available}} left</span></div></div><div class="supporter-ticket-buy"><b>€{{t.price}}</b><small>per ticket</small><button class="supporter-btn primary" [disabled]="t.available===0" (click)="add(t)">Add ticket</button></div></article>}@empty{<section class="supporter-card"><p class="supporter-muted">No tickets match your filters.</p></section>}</section><aside class="supporter-card supporter-cart"><div class="supporter-card-head"><div><h3>Your basket</h3><p>Review selected match tickets</p></div><span class="supporter-pill">{{cartCount}} ITEMS</span></div>@for(item of cart;track item.ticket.id){<div class="supporter-cart-row"><div><b>{{item.ticket.homeTeam}} vs {{item.ticket.awayTeam}}</b><small class="d-block supporter-muted">{{item.ticket.category}} · €{{item.ticket.price}} each</small><div class="supporter-quantity"><button (click)="change(item.ticket,-1)">−</button><b>{{item.quantity}}</b><button (click)="change(item.ticket,1)">+</button></div></div><b>€{{item.ticket.price*item.quantity}}</b></div>}@empty{<div class="supporter-cart-empty"><i class="bi bi-ticket-perforated"></i><p>Your basket is empty</p><small>Add tickets to start planning your matchday.</small></div>}<div class="supporter-cart-total"><span>Subtotal</span><b>€{{cartTotal}}</b></div><button class="supporter-btn primary w-100" [disabled]="cartCount===0" (click)="checkout()">Continue to checkout</button><small class="supporter-muted d-block mt-2">Demo flow only — no payment is processed.</small>@if(confirmation){<div class="supporter-confirmation"><i class="bi bi-check-circle"></i><b>Order reserved locally</b><small>Your demo order {{confirmation}} has been created.</small></div>}</aside></div>',
  styleUrl: "./supporter-tickets.component.css",
  styles: [
    ".supporter-market-layout{display:grid;grid-template-columns:minmax(0,1.7fr) minmax(270px,.8fr);gap:18px;margin-top:22px}.supporter-market-tools{display:flex;gap:10px;margin-bottom:14px}.supporter-market-tools .form-control{flex:1;min-width:160px}.supporter-market-tools .form-select{max-width:160px}.supporter-ticket{display:flex;gap:14px;align-items:center;padding:17px;margin-bottom:12px;border:1px solid #293641;border-radius:14px;background:#121d26}.supporter-ticket-date{width:53px;height:58px;flex-shrink:0;border-radius:11px;background:#293b30;color:#c9f36a;display:grid;align-content:center;justify-items:center}.supporter-ticket-date b{font-size:20px;line-height:1}.supporter-ticket-date small{font-size:10px}.supporter-ticket-main{flex:1;min-width:0}.supporter-ticket-main h3{font-size:17px;font-weight:850;margin:5px 0}.supporter-ticket-main h3 span{color:#8c9aa4;font-size:12px;font-weight:500}.supporter-ticket-main p{font-size:11px;margin:0 0 9px}.supporter-ticket-meta{display:flex;gap:10px;flex-wrap:wrap;color:#aab7bf;font-size:10px}.supporter-ticket-tag{color:#c9f36a}.supporter-ticket-buy{display:grid;justify-items:end;gap:4px}.supporter-ticket-buy b{font-size:20px}.supporter-ticket-buy small{font-size:9px;color:#82909b;margin-bottom:5px}.supporter-cart{height:max-content;position:sticky;top:95px}.supporter-cart-row{display:flex;justify-content:space-between;gap:10px;padding:13px 0;border-bottom:1px solid #293641;font-size:11px}.supporter-quantity{display:flex;align-items:center;gap:10px;margin-top:8px}.supporter-quantity button{border:1px solid #40505a;background:#1a2931;color:#c9f36a;width:25px;height:25px;border-radius:7px}.supporter-cart-total{display:flex;justify-content:space-between;padding:18px 0;font-size:14px}.supporter-cart-total b{font-size:19px;color:#c9f36a}.supporter-cart-empty{text-align:center;padding:25px 10px;color:#aab7bf}.supporter-cart-empty i{font-size:28px;color:#c9f36a}.supporter-cart-empty small{font-size:10px}.supporter-confirmation{display:grid;gap:5px;padding:12px;margin-top:12px;border-radius:10px;background:#203529;color:#c9f36a}.supporter-confirmation small{color:#c4d2c4;font-size:10px}@media(max-width:1000px){.supporter-market-layout{grid-template-columns:1fr}.supporter-cart{position:static}}@media(max-width:620px){.supporter-market-tools{flex-direction:column}.supporter-market-tools .form-select{max-width:none}.supporter-ticket{align-items:flex-start;flex-wrap:wrap}.supporter-ticket-buy{margin-left:auto}}",
  ],
})
export class SupporterTicketsComponent {
  query = "";
  category = "All categories";
  sort = "date";
  confirmation = "";
  cart: { ticket: SupporterTicket; quantity: number }[] = [];
  tickets: SupporterTicket[] = [
    {
      id: "TK-01",
      match: "Stuttgart United vs Rhein City",
      homeTeam: "Stuttgart United",
      awayTeam: "Rhein City",
      competition: "Premier Division",
      venue: "Neckarstadion",
      date: "2026-12-12",
      kickoff: "18:30",
      section: "East Stand",
      seat: "E14",
      price: 38,
      available: 24,
      category: "Standard",
    },
    {
      id: "TK-02",
      match: "Stuttgart United vs Bavaria Athletic",
      homeTeam: "Stuttgart United",
      awayTeam: "Bavaria Athletic",
      competition: "National Cup",
      venue: "Neckarstadion",
      date: "2026-12-19",
      kickoff: "20:00",
      section: "West Stand",
      seat: "W03",
      price: 72,
      available: 12,
      category: "Premium",
    },
    {
      id: "TK-03",
      match: "Rhein City vs Westfalen SC",
      homeTeam: "Rhein City",
      awayTeam: "Westfalen SC",
      competition: "Premier Division",
      venue: "Rhein Arena",
      date: "2026-12-21",
      kickoff: "15:30",
      section: "Club Lounge",
      seat: "L02",
      price: 145,
      available: 5,
      category: "VIP",
    },
    {
      id: "TK-04",
      match: "Stuttgart United vs Nordstadt FC",
      homeTeam: "Stuttgart United",
      awayTeam: "Nordstadt FC",
      competition: "Premier Division",
      venue: "Neckarstadion",
      date: "2027-01-08",
      kickoff: "19:00",
      section: "North Stand",
      seat: "N21",
      price: 29,
      available: 40,
      category: "Standard",
    },
  ];
  get filtered() {
    let list = this.tickets.filter(
      (t) =>
        (t.match.toLowerCase().includes(this.query.toLowerCase()) ||
          t.venue.toLowerCase().includes(this.query.toLowerCase()) ||
          t.competition.toLowerCase().includes(this.query.toLowerCase())) &&
        (this.category === "All categories" || t.category === this.category),
    );
    return [...list].sort((a, b) =>
      this.sort === "price" ? a.price - b.price : a.date.localeCompare(b.date),
    );
  }
  get cartCount() {
    return this.cart.reduce((n, x) => n + x.quantity, 0);
  }
  get cartTotal() {
    return this.cart.reduce((n, x) => n + x.ticket.price * x.quantity, 0);
  }
  get lowestPrice() {
    return Math.min(...this.tickets.map((t) => t.price));
  }
  day(d: string) {
    return d.slice(8, 10);
  }
  month(d: string) {
    return new Date(d + "T00:00:00").toLocaleDateString("en", {
      month: "short",
    });
  }
  add(t: SupporterTicket) {
    const x = this.cart.find((i) => i.ticket.id === t.id);
    if (x) {
      if (x.quantity < t.available) x.quantity++;
    } else this.cart.push({ ticket: t, quantity: 1 });
    this.confirmation = "";
  }
  change(t: SupporterTicket, n: number) {
    const x = this.cart.find((i) => i.ticket.id === t.id);
    if (!x) return;
    x.quantity += n;
    if (x.quantity <= 0)
      this.cart = this.cart.filter((i) => i.ticket.id !== t.id);
  }
  checkout() {
    if (!this.cartCount) return;
    this.confirmation = "ORD-" + Date.now().toString().slice(-6);
    this.cart = [];
  }
}
