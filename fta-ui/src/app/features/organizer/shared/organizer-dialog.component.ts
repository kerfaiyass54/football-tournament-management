import { Component, EventEmitter, Input, Output } from "@angular/core";
@Component({
  selector: "app-organizer-dialog",
  standalone: true,
  template: ` @if (open) {
    <div class="dialog-backdrop" (click)="backdrop($event)">
      <section
        class="team-dialog"
        role="dialog"
        aria-modal="true"
        [attr.aria-label]="title"
      >
        <header class="dialog-header">
          <div>
            <span class="eyebrow">ORGANIZER HUB · OPERATIONS</span>
            <h2>{{ title }}</h2>
            <p>{{ description }}</p>
          </div>
          <button
            type="button"
            class="dialog-close"
            (click)="closed.emit()"
            aria-label="Close"
          >
            <i class="bi bi-x-lg"></i>
          </button>
        </header>
        <div class="dialog-body"><ng-content /></div>
      </section>
    </div>
  }`,
  styleUrl: "./organizer-dialog.component.css",
})
export class OrganizerDialogComponent {
  @Input() open = false;
  @Input() title = "Edit details";
  @Input() description = "Update the information below.";
  @Output() closed = new EventEmitter<void>();
  backdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.closed.emit();
  }
}
