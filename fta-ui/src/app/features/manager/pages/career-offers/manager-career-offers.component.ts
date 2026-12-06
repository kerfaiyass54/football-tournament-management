import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { forkJoin, of } from "rxjs";
import { catchError, map } from "rxjs/operators";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { ManagerWorkspaceApi } from "../../core/manager-workspace.api";

interface CareerRow {
  id: string;
  teamName: string;
  startYear: number | string;
  duration: string;
  renewable: boolean;
  status: string;
}
interface CareerRequestRow {
  id: string;
  teamName: string;
  startYear: number | string;
  duration: string;
  renewable: boolean;
  status: string;
}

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
  private readonly actorIdentity = inject(ActorIdentityService);

  managerId = "";
  careers: CareerRow[] = [];
  requests: CareerRequestRow[] = [];
  loading = false;
  error = "";
  actionPending = "";

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      this.managerId = this.actorIdentity.resolve("manager", params.get("managerId"));
      if (!this.managerId) {
        this.error = "No manager identity is configured. Set managerId in the actor configuration or pass it in the URL.";
        return;
      }
      this.load();
    });
  }

  private load(): void {
    this.loading = true;
    this.error = "";
    forkJoin({
      history: this.api.career(this.managerId),
      requests: this.api.renewalRequests(this.managerId),
    }).subscribe({
      next: ({ history, requests }) => {
        const historyRows = (history ?? []) as any[];
        const requestRows = (requests ?? []) as any[];
        const allRows = [...historyRows, ...requestRows];
        if (!allRows.length) {
          this.careers = [];
          this.requests = [];
          this.loading = false;
          return;
        }
        forkJoin(allRows.map((row) =>
          this.api.team(String(row.teamId)).pipe(
            map((team: any) => team?.name || "Team details unavailable"),
            catchError(() => of("Team details unavailable")),
          ),
        )).subscribe({
          next: (names) => {
            const historyNames = names.slice(0, historyRows.length);
            const requestNames = names.slice(historyRows.length);
            this.careers = historyRows.map((row, index) => ({
              id: String(row.id),
              teamName: historyNames[index] as string,
              startYear: row.yearStart ?? "—",
              duration: row.duration == null ? "Not provided" : `${row.duration} months`,
              renewable: Boolean(row.renewable),
              status: "Recorded career",
            }));
            this.requests = requestRows.map((row, index) => ({
              id: String(row.id),
              teamName: requestNames[index] as string,
              startYear: row.yearStart ?? "—",
              duration: row.duration == null ? "Not provided" : `${row.duration} months`,
              renewable: Boolean(row.renewable),
              status: String(row.status ?? "UNKNOWN"),
            }));
            this.loading = false;
          },
          error: () => {
            this.loading = false;
            this.error = "Related team names could not be resolved.";
          },
        });
      },
      error: () => {
        this.loading = false;
        this.error = "Career history or incoming career requests could not be loaded.";
      },
    });
  }

  decide(request: CareerRequestRow, status: "ACCEPTED" | "REFUSED"): void {
    if (this.actionPending) return;
    this.actionPending = request.id;
    this.api.decideCareer(this.managerId, request.id, status).subscribe({
      next: () => {
        this.actionPending = "";
        this.load();
      },
      error: () => {
        this.actionPending = "";
        this.error = "The career request decision could not be saved.";
      },
    });
  }

  get openRequestsCount(): number { return this.requests.filter((request) => request.status === "ASKED" || request.status === "PENDING").length; }
  get renewableCareerCount(): number { return this.careers.filter((career) => career.renewable).length; }

  label(value: string): string {
    return value.toLowerCase().split("_").map((part) =>
      part.charAt(0).toUpperCase() + part.slice(1),
    ).join(" ");
  }
}
