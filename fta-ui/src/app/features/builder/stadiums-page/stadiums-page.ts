import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { StadiumFormComponent } from "./stadium-form.component";
import { OperationFormComponent } from "./operation-form.component";
import { StadiumService } from "../core/stadium.service";
import { Operation, OperationStatus, OperationVerification, Stadium } from "../core/stadium.models";

@Component({ selector: "app-builder-stadiums-page", standalone: true, imports: [CommonModule, FormsModule, StadiumFormComponent, OperationFormComponent], templateUrl: "./stadiums-page.html", styleUrl: "./stadiums-page.css" })
export class StadiumsPage implements OnInit {
  private readonly stadiumService = inject(StadiumService);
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

  ngOnInit(): void { this.loadStadiums(); }

  loadStadiums(): void {
    this.loading = true;
    this.error = "";
    this.stadiumService.getStadiums().subscribe({
      next: (page) => {
        this.stadiums = page.content ?? [];
        this.loading = false;
        if (this.selectedStadium) {
          this.selectedStadium = this.stadiums.find((item) => item.id === this.selectedStadium?.id) ?? null;
          if (this.selectedStadium) this.loadSelectedData();
          else { this.operations = []; this.verification = null; }
        }
      },
      error: () => { this.loading = false; this.error = "Unable to load stadium records from the Stadium service."; },
    });
  }

  get filteredStadiums(): Stadium[] {
    const query = this.search.trim().toLowerCase();
    return this.stadiums.filter((item) => !query || item.name.toLowerCase().includes(query) || item.city.toLowerCase().includes(query));
  }
  get totalCapacity(): number { return this.stadiums.reduce((sum, item) => sum + item.capacity, 0); }
  get assignedCount(): number { return this.stadiums.filter((item) => !!item.teamId).length; }
  get activeOperations(): number { return this.operations.filter((item) => item.status === "PLANNED" || item.status === "IN_PROGRESS").length; }

  selectStadium(stadium: Stadium): void { this.selectedStadium = stadium; this.showOperationForm = false; this.loadSelectedData(); }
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

  openCreateForm(): void { this.editingStadium = null; this.showStadiumForm = true; }
  openEditForm(stadium: Stadium): void { this.editingStadium = stadium; this.showStadiumForm = true; }
  onStadiumSaved(stadium: Stadium): void {
    const existed = this.stadiums.some((item) => item.id === stadium.id);
    this.showStadiumForm = false;
    this.editingStadium = null;
    this.successMessage = existed ? "Stadium updated." : "Stadium registered.";
    this.selectedStadium = stadium;
    this.loadStadiums();
  }

  requestDelete(stadium: Stadium): void { this.deletePendingId = stadium.id; }
  cancelDelete(): void { this.deletePendingId = ""; }
  deleteStadium(stadium: Stadium): void {
    this.error = "";
    this.stadiumService.deleteStadium(stadium.id).subscribe({
      next: () => {
        this.deletePendingId = "";
        this.successMessage = "Stadium deleted.";
        if (this.selectedStadium?.id === stadium.id) { this.selectedStadium = null; this.operations = []; this.verification = null; }
        this.loadStadiums();
      },
      error: (error) => {
        this.deletePendingId = "";
        this.error = error?.status === 409
          ? "This stadium still has operations. Complete or remove its operations before deleting it."
          : "The Stadium service could not delete this record.";
      },
    });
  }

  onOperationSaved(): void { this.showOperationForm = false; this.successMessage = "Operation sent to the Stadium service."; this.loadSelectedData(); }

  changeStatus(operation: Operation, status: OperationStatus): void {
    if (!this.selectedStadium) return;
    this.error = "";
    this.stadiumService.changeOperationStatus(this.selectedStadium.id, operation.id, status).subscribe({
      next: () => { this.successMessage = `Operation marked ${status.toLowerCase().replace("_", " ")}.`; this.loadSelectedData(); },
      error: (error) => {
        this.error = error?.status === 409
          ? "The backend rejected this transition because of its lifecycle rules or an overlapping operation."
          : "Unable to update operation status.";
      },
    });
  }

  statusLabel(status: string): string { return status.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase()); }
  nextStatus(operation: Operation): OperationStatus | null {
    if (operation.status === "PLANNED") return "IN_PROGRESS";
    if (operation.status === "IN_PROGRESS") return "COMPLETED";
    return null;
  }
}
