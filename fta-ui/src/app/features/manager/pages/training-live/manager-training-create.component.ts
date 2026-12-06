import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ManagerWorkspaceApi } from "../../core/manager-workspace.api";

@Component({
  selector: "app-manager-training-create",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./manager-training-create.component.html",
  styleUrl: "./manager-training-create.component.css",
})
export class ManagerTrainingCreateComponent implements OnChanges {
  private readonly api = inject(ManagerWorkspaceApi);
  @Input() teamId = "";
  @Input() fields: any[] = [];
  @Output() assigned = new EventEmitter<void>();

  saving = false;
  error = "";
  success = "";
  draft = {
    date: this.today(),
    duration: 90,
    exerciseType: "",
    fieldId: "",
  };

  ngOnChanges(changes: SimpleChanges): void {
    if (changes["fields"] && !this.draft.fieldId && this.fields.length) {
      this.draft.fieldId = String(this.fields[0].id ?? "");
    }
  }

  private today(): string {
    const now = new Date();
    const local = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    return local.toISOString().slice(0, 10);
  }

  submit(): void {
    const exerciseType = this.draft.exerciseType.trim();
    const duration = Number(this.draft.duration);
    if (!this.teamId || !this.draft.fieldId || !this.draft.date || !exerciseType) {
      this.error = "Choose a team, date and registered field, then describe the session.";
      return;
    }
    if (!Number.isInteger(duration) || duration < 15 || duration > 300) {
      this.error = "Duration must be between 15 and 300 minutes.";
      return;
    }
    if (exerciseType.length > 100) {
      this.error = "Exercise type must be 100 characters or fewer.";
      return;
    }
    if (this.saving) return;

    this.saving = true;
    this.error = "";
    this.success = "";
    this.api.assignTraining({
      date: this.draft.date,
      duration,
      exerciseType,
      teamId: this.teamId,
      fieldId: this.draft.fieldId,
    }).subscribe({
      next: () => {
        this.saving = false;
        this.success = "Training session assigned successfully.";
        this.draft = { ...this.draft, exerciseType: "" };
        this.assigned.emit();
      },
      error: () => {
        this.saving = false;
        this.error = "The Train service rejected this session. Check the selected field and schedule.";
      },
    });
  }
}
