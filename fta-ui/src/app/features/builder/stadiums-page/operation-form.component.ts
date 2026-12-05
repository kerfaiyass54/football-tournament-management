import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, Output, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { StadiumService } from "../core/stadium.service";
import { Operation, OperationRequest, OperationType } from "../core/stadium.models";

@Component({
  selector: "app-operation-form",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./operation-form.component.html",
  styleUrl: "./operation-form.component.css",
})
export class OperationFormComponent {
  @Input({ required: true }) stadiumId!: string;
  @Output() saved = new EventEmitter<Operation>();
  @Output() cancelled = new EventEmitter<void>();
  private readonly stadiumService = inject(StadiumService);

  readonly types: OperationType[] = [
    "FOUNDATION_INSPECTION", "STAND_CONSTRUCTION", "ROOF_INSTALLATION", "STRUCTURAL_REPAIR",
    "LOAD_BEARING_ASSESSMENT", "GRASS_INSTALLATION", "HYBRID_TURF_INSTALLATION",
    "SYNTHETIC_SURFACE_INSTALLATION", "TURF_MAINTENANCE", "SURFACE_REPLACEMENT",
    "IRRIGATION_SYSTEM_INSTALL", "DRAINAGE_SYSTEM_INSTALL", "WATERPROOFING", "DRAINAGE_MAINTENANCE",
    "FLOODLIGHT_INSTALLATION", "SCOREBOARD_INSTALLATION", "LIGHTING_UPGRADE", "ELECTRICAL_MAINTENANCE",
    "SAFETY_AUDIT", "ACCESSIBILITY_UPGRADE", "EMERGENCY_EXIT_INSTALLATION", "CROWD_CONTROL_SETUP",
    "FIRE_SAFETY_INSPECTION", "BUDGET_PLANNING", "SCHEDULE_MANAGEMENT", "CONTRACTOR_SUPERVISION",
    "PROGRESS_REPORTING", "COST_ESTIMATION", "FIFA_COMPLIANCE_AUDIT", "UEFA_COMPLIANCE_AUDIT",
    "LOCAL_CODE_INSPECTION", "CERTIFICATION_RENEWAL", "PERMIT_ACQUISITION", "SMART_TECH_INTEGRATION",
    "RETRACTABLE_ROOF_INSTALL", "VAR_SYSTEM_SETUP", "DIGITAL_INFRASTRUCTURE_UPGRADE",
    "SOLAR_PANEL_INSTALLATION", "RAINWATER_HARVESTING_SETUP", "LEED_CERTIFICATION_PROCESS",
    "ENERGY_EFFICIENCY_AUDIT", "WASTE_MANAGEMENT_SETUP",
  ];

  name = "";
  description = "";
  type: OperationType = "SAFETY_AUDIT";
  startTime = this.localDateTime(new Date(Date.now() + 60 * 60 * 1000));
  endTime = this.localDateTime(new Date(Date.now() + 2 * 60 * 60 * 1000));
  saving = false;
  error = "";
  private readonly stadiumServiceRef = inject(StadiumService);

  submit(): void {
    if (this.saving || !this.name.trim() || !this.startTime || !this.endTime) return;
    const start = new Date(this.startTime);
    const end = new Date(this.endTime);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end <= start) {
      this.error = "The end time must be later than the start time.";
      return;
    }
    const request: OperationRequest = {
      name: this.name.trim(), description: this.description.trim(), type: this.type,
      startTime: start.toISOString(), endTime: end.toISOString(),
    };
    this.saving = true;
    this.error = "";
    this.stadiumServiceRef.createOperation(this.stadiumId, request).subscribe({
      next: (operation) => { this.saving = false; this.saved.emit(operation); },
      error: (error) => {
        this.saving = false;
        this.error = error?.status === 409
          ? "This operation conflicts with the venue schedule."
          : "The operation could not be sent to the Stadium service.";
      },
    });
  }

  label(value: string): string { return value.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase()); }
  private localDateTime(value: Date): string {
    const local = new Date(value.getTime() - value.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 16);
  }
}
