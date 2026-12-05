import { Component, EventEmitter, Input, Output } from "@angular/core";

@Component({
  selector: "app-team-dialog",
  standalone: true,
  template: `
    @if (open) {
      <div class="dialog-backdrop" (click)="onBackdrop($event)">
        <section
          class="team-dialog"
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="title"
        >
          <header class="dialog-header">
            <div>
              <span class="eyebrow">CLUBHOUSE · TEAM OPERATIONS</span>
              <h2>{{ title }}</h2>
              <p>{{ description }}</p>
            </div>
            <button
              type="button"
              class="dialog-close"
              (click)="closed.emit()"
              aria-label="Close dialog"
            >
              <i class="bi bi-x-lg"></i>
            </button>
          </header>
          <div class="dialog-body"><ng-content /></div>
        </section>
      </div>
    }
  `,
  styleUrl: "./team-dialog.component.css",
})
export class TeamDialogComponent {
  @Input() open = false;
  @Input() title = "Edit details";
  @Input() description = "Update the information below.";
  @Output() closed = new EventEmitter<void>();
  onBackdrop(event: MouseEvent): void {
    if (event.target === event.currentTarget) this.closed.emit();
  }
}
