import { Component, EventEmitter, Input, Output } from "@angular/core";
@Component({
  selector: "app-manager-dialog",
  standalone: true,
  template: ` @if (open) {
    <div class="manager-dialog-backdrop" (click)="closed.emit()">
      <section
        class="manager-dialog"
        (click)="$event.stopPropagation()"
        role="dialog"
        aria-modal="true"
      >
        <div class="d-flex justify-content-between align-items-start gap-3">
          <div>
            <h2>{{ title }}</h2>
            <p>{{ description }}</p>
          </div>
          <button
            class="manager-icon-btn"
            type="button"
            aria-label="Close"
            (click)="closed.emit()"
          >
            ×
          </button>
        </div>
        <ng-content />
      </section>
    </div>
  }`,
  styleUrl: "./manager-dialog.component.css",
})
export class ManagerDialogComponent {
  @Input() open = false;
  @Input() title = "";
  @Input() description = "";
  @Output() closed = new EventEmitter<void>();
}
