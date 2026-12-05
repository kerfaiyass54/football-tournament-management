import { Component, Input } from "@angular/core";

@Component({
  selector: "app-data-card",
  standalone: true,
  template: `
    <article class="data-card">
      <div class="card-heading">
        <h2>{{ title }}</h2>
        @if (subtitle) {
          <p>{{ subtitle }}</p>
        }
      </div>
      <div class="card-content"><ng-content /></div>
    </article>
  `,
  styleUrl: "./data-card.component.css",
  styles: [
    `
      .data-card {
        height: 100%;
        padding: 1.25rem;
        border: 1px solid #e5e7eb;
        border-radius: 1rem;
        background: #fff;
        box-shadow: 0 8px 24px rgb(15 23 42 / 5%);
      }
      .card-heading h2 {
        margin: 0;
        color: #111827;
        font-size: 1rem;
      }
      .card-heading p {
        margin: 0.35rem 0 1rem;
        color: #6b7280;
        font-size: 0.875rem;
      }
      .card-content {
        min-width: 0;
      }
    `,
  ],
})
export class DataCardComponent {
  @Input({ required: true }) title = "";
  @Input() subtitle = "";
}
