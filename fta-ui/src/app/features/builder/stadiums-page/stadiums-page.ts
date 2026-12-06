import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../shared/services/actor-identity.service";
import { StadiumFormComponent } from "./stadium-form.component";
import { OperationFormComponent } from "./operation-form.component";
import { StadiumService } from "../core/stadium.service";
import { BuilderWorkspaceApi } from "../core/builder-workspace.api";
import { Operation, OperationStatus, OperationVerification, Stadium } from "../core/stadium.models";
import { forkJoin } from "rxjs";

@Component({ selector: "app-builder-stadiums-page", standalone: true, imports: [CommonModule, FormsModule, StadiumFormComponent, OperationFormComponent], templateUrl: "./stadiums-page.html", styleUrl: "./stadiums-page.css" })
export class StadiumsPage implements OnInit {
  private readonly stadiumService = inject(StadiumService);
  private readonly api = inject(BuilderWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);
  builderId = 0;
  linkedIds = new Set<string>();
  stadiums: Stadium[] = [];
  selectedStadium: Stadium | null = null;
  operations: Operation[] = [];
  verification: OperationVerification | null = null;
  loading = true;
  loadingOperations = false;
  error = "";
  successMessage = "";
  search = "";
  showStadiumForm = false;
  editingStadium: Stadium | null = null;
  showOperationForm = false;
  deletePendingId = "";
  pendingLinkId = "";

  ngOnInit(): void {
    this.builderId = Number(this.actorIdentity.resolve("builder", this.route.snapshot.queryParamMap.get("builderId")));
    if (!Number.isInteger(this.builderId) || this.builderId <= 0) {
      this.loading = false; this.error = "Open stadium management from your builder workspace to load your assigned facilities."; return;
    }
    this.loadStadiums();
  }

  loadStadiums(): void {
    this.loading = true; this.error = "";
    forkJoin({ page: this.stadiumService.getStadiums(0, 100), linked: this.api.linkedStadiums(this.builderId) }).subscribe({
      next: ({ page, linked }) => {
        this.stadiums = page.content ?? [];
        this.linkedIds = new Set(linked ?? []);
        this.loading = false;
        if (this.selectedStadium) {
          this.selectedStadium = this.isLinked(this.selectedStadium) ? this.stadiums.find((item) => item.id === this.selectedStadium?.id) ?? null : null;
          if (this.selectedStadium) this.loadSelectedData(); else { this.operations = []; this.verification = null; }
        }
      },
      error: () => { this.loading = false; this.error = "Stadium directory or builder facility links could not be loaded."; },
    });
  }

  get filteredStadiums(): Stadium[] {
    const query = this.search.trim().toLowerCase();
    return this.stadiums.filter((item) => !query || item.name.toLowerCase().includes(query) || item.city.toLowerCase().includes(query));
  }
  get totalCapacity(): number { return this.stadiums.filter(item => this.isLinked(item)).reduce((sum, item) => sum + item.capacity, 0); }
  get assignedCount(): number { return this.stadiums.filter((item) => this.isLinked(item) && !!item.teamId).length; }
  get activeOperations(): number { return this.operations.filter((item) => item.status === "PLANNED" || item.status === "IN_PROGRESS").length; }
  isLinked(stadium: Stadium): boolean { return this.linkedIds.has(stadium.id); }

  selectStadium(stadium: Stadium): void {
    if (!this.isLinked(stadium)) { this.error = "Link this stadium to your builder profile before managing its operations."; return; }
    this.error = ""; this.selectedStadium = stadium; this.showOperationForm = false; this.loadSelectedData();
  }
  private loadSelectedData(): void { if (this.selectedStadium) { this.loadOperations(); this.verifyReadiness(); } }

  loadOperations(): void {
    if (!this.selectedStadium) return;
    this.loadingOperations = true;
    this.stadiumService.getOperations(this.selectedStadium.id, undefined, 0, 100).subscribe({
      next: (page) => { this.operations = page.content ?? []; this.loadingOperations = false; },
      error: () => { this.loadingOperations = false; this.error = "Unable to retrieve operations for the selected stadium."; },
    });
  }

  verifyReadiness(): void {
    if (!this.selectedStadium) return;
    this.stadiumService.verifyOperations(this.selectedStadium.id).subscribe({
      next: (result) => { this.verification = result; },
      error: () => { this.verification = null; this.error = "The backend readiness verification could not be completed."; },
    });
  }

  toggleLink(stadium: Stadium): void {
    if (this.pendingLinkId) return;
    this.pendingLinkId = stadium.id; this.error = ""; this.successMessage = "";
    const request = this.isLinked(stadium) ? this.api.unlinkStadium(this.builderId, stadium.id) : this.api.linkStadium(this.builderId, stadium.id);
    request.subscribe({
      next: (ids) => {
        this.linkedIds = new Set(ids ?? []); this.pendingLinkId = "";
        if (!this.isLinked(stadium) && this.selectedStadium?.id === stadium.id) { this.selectedStadium = null; this.operations = []; this.verification = null; }
        this.successMessage = this.isLinked(stadium) ? "Stadium linked to your builder profile." : "Stadium unlinked from your builder profile.";
        this.loadStadiums();
      },
      error: () => { this.pendingLinkId = ""; this.error = "Stadium link could not be changed. It may already belong to another builder."; },
    });
  }

  openCreateForm(): void { this.editingStadium = null; this.showStadiumForm = true; }
  openEditForm(stadium: Stadium): void { this.editingStadium = stadium; this.showStadiumForm = true; }
  onStadiumSaved(stadium: Stadium): void {
    const existed = this.stadiums.some((item) => item.id === stadium.id);
    this.showStadiumForm = false; this.editingStadium = null; this.selectedStadium = stadium;
    if (!this.linkedIds.has(stadium.id)) {
      this.api.linkStadium(this.builderId, stadium.id).subscribe({
        next: (ids) => { this.linkedIds = new Set(ids ?? []); this.successMessage = existed ? "Stadium updated and linked." : "Stadium registered and linked."; this.loadStadiums(); },
        error: () => { this.error = "Stadium was saved but could not be linked to this builder profile."; this.loadStadiums(); },
      });
    } else { this.successMessage = existed ? "Stadium updated." : "Stadium registered."; this.loadStadiums(); }
  }

  requestDelete(stadium: Stadium): void { this.deletePendingId = stadium.id; }
  cancelDelete(): void { this.deletePendingId = ""; }
  deleteStadium(stadium: Stadium): void {
    this.error = "";
    this.stadiumService.getOperations(stadium.id, undefined, 0, 1).subscribe({
      next: (page) => {
        if ((page.totalElements ?? page.content?.length ?? 0) > 0) {
          this.deletePendingId = "";
          this.error = "This stadium still has operation records. Keep it linked and resolve those records before deletion.";
          return;
        }
        const remove = () => this.stadiumService.deleteStadium(stadium.id).subscribe({
          next: () => { this.deletePendingId = ""; this.successMessage = "Stadium deleted."; if (this.selectedStadium?.id === stadium.id) { this.selectedStadium = null; this.operations = []; this.verification = null; } this.loadStadiums(); },
          error: () => { this.deletePendingId = ""; this.error = "The Stadium service could not delete this record."; },
        });
        if (this.isLinked(stadium)) this.api.unlinkStadium(this.builderId, stadium.id).subscribe({
          next: (ids) => { this.linkedIds = new Set(ids ?? []); remove(); },
          error: () => { this.deletePendingId = ""; this.error = "The stadium could not be unlinked before deletion."; },
        });
        else remove();
      },
      error: () => { this.deletePendingId = ""; this.error = "The stadium's operation records could not be checked before deletion."; },
    });
  }

  onOperationSaved(): void { this.showOperationForm = false; this.successMessage = "Operation sent to the Stadium service."; this.loadSelectedData(); }
  changeStatus(operation: Operation, status: OperationStatus): void {
    if (!this.selectedStadium) return;
    this.error = "";
    this.stadiumService.changeOperationStatus(this.selectedStadium.id, operation.id, status).subscribe({
      next: () => { this.successMessage = status === "CANCELLED" ? "Operation refused or cancelled." : `Operation marked ${status.toLowerCase().replace("_", " ")}.`; this.loadSelectedData(); },
      error: (error) => { this.error = error?.status === 409 ? "The backend rejected this transition because of its lifecycle rules or an overlapping operation." : "Unable to update operation status."; },
    });
  }
  statusLabel(status: string): string { return status.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase()); }
  nextStatus(operation: Operation): OperationStatus | null { if (operation.status === "PLANNED") return "IN_PROGRESS"; if (operation.status === "IN_PROGRESS") return "COMPLETED"; return null; }
}
