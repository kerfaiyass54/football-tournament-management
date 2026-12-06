import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from "@angular/core";
import { FormsModule } from "@angular/forms";

export interface AdminEditorField {
  key: string;
  label: string;
  type?: "text" | "number" | "color" | "select";
  required?: boolean;
  min?: number;
  max?: number;
  step?: number;
  options?: string[];
}

@Component({
  selector: "app-admin-record-editor",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./admin-record-editor.component.html",
  styleUrl: "./admin-record-editor.component.css",
})
export class AdminRecordEditorComponent implements OnChanges {
  @Input() open = false;
  @Input() title = "Record details";
  @Input() fields: AdminEditorField[] = [];
  @Input() value: Record<string, unknown> = {};
  @Input() saving = false;
  @Output() save = new EventEmitter<Record<string, unknown>>();
  @Output() cancel = new EventEmitter<void>();

  draft: Record<string, unknown> = {};

  ngOnChanges(changes: SimpleChanges): void {
    if (changes["value"]) this.draft = { ...this.value };
  }

  submit(): void {
    if (!this.saving) this.save.emit({ ...this.draft });
  }
}
