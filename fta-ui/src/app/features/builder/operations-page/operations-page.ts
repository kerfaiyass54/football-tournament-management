import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../shared/services/actor-identity.service";
import { forkJoin, of } from "rxjs";
import { catchError } from "rxjs/operators";
import { OperationFormComponent } from "../stadiums-page/operation-form.component";
import { StadiumService } from "../core/stadium.service";
import { BuilderWorkspaceApi } from "../core/builder-workspace.api";
import { Operation, OperationStatus, OperationVerification, Stadium } from "../core/stadium.models";

interface WorkOrder extends Operation { stadiumName: string; }

@Component({ selector: "app-builder-operations-page", standalone: true, imports: [CommonModule, FormsModule, OperationFormComponent], templateUrl: "./operations-page.html", styleUrl: "./operations-page.css" })
export class OperationsPage implements OnInit {
  private readonly stadiumService = inject(StadiumService);
  private readonly api = inject(BuilderWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);
  builderId = 0;
  stadiums: Stadium[] = [];
  workOrders: WorkOrder[] = [];
  selectedStadiumId = "";
  verification: OperationVerification | null = null;
  loading = true;
  loadingVerification = false;
  showOperationForm = false;
  search = "";
  statusFilter = "ALL";
  error = "";
  successMessage = "";

  ngOnInit(): void {
    this.builderId = Number(this.actorIdentity.resolve("builder", this.route.snapshot.queryParamMap.get("builderId")));
    if (!Number.isInteger(this.builderId) || this.builderId <= 0) { this.loading = false; this.error = "Open operations management from your builder workspace to manage your assigned venues."; return; }
    this.loadData();
  }

  loadData(): void {
    this.loading = true; this.error = "";
    forkJoin({
      page: this.stadiumService.getStadiums(0, 100),
      linked: this.api.linkedStadiums(this.builderId),
    }).subscribe({
      next: ({ page, linked }) => {
        const linkedIds = new Set(linked ?? []);
        this.stadiums = (page.content ?? []).filter((stadium) => linkedIds.has(stadium.id));
        if (!this.selectedStadiumId || !this.stadiums.some((stadium) => stadium.id === this.selectedStadiumId)) {
          this.selectedStadiumId = this.stadiums[0]?.id ?? "";
        }
        if (!this.stadiums.length) { this.workOrders = []; this.loading = false; this.verification = null; return; }
        forkJoin(this.stadiums.map((stadium) =>
          this.stadiumService.getOperations(stadium.id, undefined, 0, 100).pipe(
            catchError(() => of({ content: [] as Operation[], totalElements: 0, totalPages: 0, number: 0, size: 100 })),
          ),
        )).subscribe({
          next: (pages) => {
            this.workOrders = pages.flatMap((result, index) =>
              (result.content ?? []).map((operation) => ({ ...operation, stadiumName: this.stadiums[index].name })),
            ).sort((a, b) => b.startTime.localeCompare(a.startTime));
            this.loading = false;
            if (this.selectedStadiumId) this.verifyReadiness();
          },
          error: () => { this.loading = false; this.error = "Unable to aggregate stadium operations."; },
        });
      },
      error: () => { this.loading = false; this.error = "Builder facility links or stadium records could not be loaded."; },
    });
  }

  get selectedStadium(): Stadium | null { return this.stadiums.find((stadium) => stadium.id === this.selectedStadiumId) ?? null; }
  get plannedCount(): number { return this.workOrders.filter((item) => item.status === "PLANNED").length; }
  get activeCount(): number { return this.workOrders.filter((item) => item.status === "IN_PROGRESS").length; }
  get completedCount(): number { return this.workOrders.filter((item) => item.status === "COMPLETED").length; }
  get filteredWorkOrders(): WorkOrder[] {
    const query = this.search.trim().toLowerCase();
    return this.workOrders.filter((item) =>
      (this.statusFilter === "ALL" || item.status === this.statusFilter) &&
      (!query || item.name.toLowerCase().includes(query) || item.stadiumName.toLowerCase().includes(query) || item.id.toLowerCase().includes(query)));
  }

  selectStadium(stadiumId: string): void { this.selectedStadiumId = stadiumId; this.showOperationForm = false; this.verifyReadiness(); }
  onOperationSaved(): void { this.showOperationForm = false; this.successMessage = "Operation sent successfully."; this.loadData(); }
  verifyReadiness(): void {
    if (!this.selectedStadiumId) { this.verification = null; return; }
    this.loadingVerification = true;
    this.stadiumService.verifyOperations(this.selectedStadiumId).subscribe({
      next: (result) => { this.verification = result; this.loadingVerification = false; },
      error: () => { this.verification = null; this.loadingVerification = false; this.error = "Backend verification failed for the selected stadium."; },
    });
  }

  changeStatus(operation: WorkOrder, status: OperationStatus): void {
    this.stadiumService.changeOperationStatus(operation.stadiumId, operation.id, status).subscribe({
      next: () => { this.successMessage = `Operation marked ${status.toLowerCase().replace("_", " ")}.`; this.loadData(); },
      error: (error) => {
        this.error = error?.status === 409
          ? "The backend rejected the transition because the operation is final or overlaps another active work order."
          : "Unable to update this operation.";
      },
    });
  }

  nextStatus(operation: WorkOrder): OperationStatus | null {
    if (operation.status === "PLANNED") return "IN_PROGRESS";
    if (operation.status === "IN_PROGRESS") return "COMPLETED";
    return null;
  }
  statusLabel(status: string): string { return status.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase()); }
}
