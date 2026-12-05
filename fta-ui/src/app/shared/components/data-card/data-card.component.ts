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
})
export class DataCardComponent {
  @Input({ required: true }) title = "";
  @Input() subtitle = "";
}
