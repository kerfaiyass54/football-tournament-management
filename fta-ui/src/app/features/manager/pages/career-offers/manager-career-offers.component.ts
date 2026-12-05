import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { forkJoin, of } from "rxjs";
import { catchError, map } from "rxjs/operators";
import { ManagerWorkspaceApi } from "../../core/manager-workspace.api";

interface CareerRow { id: string; teamName: string; startDate: string; endDate: string; duration: string; renewable: boolean; status: string; }
interface OfferRow { id: string; teamName: string; competition: string; role: string; salary: number; duration: string; sentAt: string; status: "Pending" | "Accepted" | "Rejected"; }
interface RenewalRow { id: string; teamName: string; status: string; yearStart: number; duration: number; }

@Component({
  selector: "app-manager-career-offers",
  standalone: true,
  imports: [FormsModule],
  templateUrl: "./manager-career-offers.component.html",
  styleUrl: "./manager-career-offers.component.css",
})
export class ManagerCareerOffersComponent implements OnInit {
  private readonly api = inject(ManagerWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  managerId = "";
  careers: CareerRow[] = [];
  offers: OfferRow[] = [];
  renewalRequests: RenewalRow[] = [];
  search = "";
  statusFilter = "All";
  loading = false;
  error = "";
  actionPending = "";

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      this.managerId = params.get("managerId") ?? "";
      if (!this.managerId) { this.error = "Open this page with a managerId query parameter."; return; }
      this.load();
    });
  }

  private resolveNames(rows: any[]): any[] {
    if (!rows.length) return [];
    return forkJoin(rows.map((row) =>
      this.api.team(String(row.teamId)).pipe(
        map((team: any) => team?.name || "Team unavailable"),
        catchError(() => of("Team unavailable")),
      ),
    )).pipe(map((names) => rows.map((row, index) => ({ ...row, teamName: names[index] })))) as any;
  }

  private load(): void {
    this.loading = true; this.error = "";
    forkJoin({
      offers: this.api.offers(this.managerId),
      history: this.api.career(this.managerId),
      renewals: this.api.renewalRequests(this.managerId),
    }).subscribe({
      next: ({ offers, history, renewals }) => {
        const offerRows = offers as any[];
        const historyRows = history as any[];
        const renewalRows = renewals as any[];
        const allRows = [...offerRows, ...historyRows, ...renewalRows];
        if (!allRows.length) { this.offers = []; this.careers = []; this.renewalRequests = []; this.loading = false; return; }
        forkJoin(allRows.map((row) => this.api.team(String(row.teamId)).pipe(
          map((team: any) => team?.name || "Team unavailable"),
          catchError(() => of("Team unavailable")),
        ))).subscribe({
          next: (names) => {
            let index = 0;
            const offerNames = names.slice(index, index += offerRows.length);
            const historyNames = names.slice(index, index += historyRows.length);
            const renewalNames = names.slice(index, index + renewalRows.length);
            this.offers = offerRows.map((row, i) => ({
              id: row.id, teamName: offerNames[i] as string, competition: "—", role: "Manager",
              salary: Number(row.salary ?? 0), duration: `${row.duration ?? 0} months`,
              sentAt: row.createdAt ? new Date(row.createdAt).toLocaleDateString() : "—",
              status: ({ PENDING: "Pending", ACCEPTED: "Accepted", REJECTED: "Rejected", WITHDRAWN: "Rejected" } as Record<string, OfferRow["status"]>)[row.status] ?? "Pending",
            }));
            this.careers = historyRows.map((row, i) => ({
              id: row.id, teamName: historyNames[i] as string,
              startDate: String(row.yearStart ?? "—"), endDate: "Present",
              duration: `${row.duration ?? 0} months`, renewable: !!row.renewable, status: "Active",
            }));
            this.renewalRequests = renewalRows.map((row, i) => ({
              id: row.id, teamName: renewalNames[i] as string, status: row.status,
              yearStart: row.yearStart, duration: row.duration,
            }));
            this.loading = false;
          },
          error: () => { this.loading = false; this.error = "Related team names could not be resolved."; },
        });
      },
      error: () => { this.loading = false; this.error = "Career history and incoming offers could not be loaded."; },
    });
  }

  get filteredOffers(): OfferRow[] {
    return this.offers.filter((offer) =>
      (offer.teamName + " " + offer.competition + " " + offer.role).toLowerCase().includes(this.search.toLowerCase()) &&
      (this.statusFilter === "All" || offer.status === this.statusFilter));
  }
  get trophies(): number { return 0; }
  countOffers(status: string): number { return this.offers.filter((offer) => offer.status === status).length; }

  respond(offer: OfferRow, status: "Accepted" | "Rejected"): void {
    if (this.actionPending) return;
    this.actionPending = offer.id;
    this.api.respondToOffer(this.managerId, offer.id, status === "Accepted" ? "ACCEPTED" : "REJECTED").subscribe({
      next: () => { this.actionPending = ""; this.load(); },
      error: () => { this.actionPending = ""; this.error = "The offer decision could not be saved."; },
    });
  }

  acceptRenewal(renewal: RenewalRow): void {
    if (this.actionPending) return;
    this.actionPending = renewal.id;
    this.api.acceptRenewal(this.managerId, renewal.id).subscribe({
      next: () => { this.actionPending = ""; this.load(); },
      error: () => { this.actionPending = ""; this.error = "The renewal request could not be accepted."; },
    });
  }
}
