import { Component, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";

@Component({
  selector: "app-team-placeholder",
  standalone: true,
  template: `<div class="team-page">
    <div class="page-heading">
      <div>
        <div class="eyebrow">
          <span class="eyebrow-line"></span>{{ eyebrow }}
        </div>
        <h1>{{ title }}<span>.</span></h1>
        <p class="page-subtitle">
          Your club workspace is ready for this module.
        </p>
      </div>
    </div>
    <div class="panel-card placeholder-panel">
      <div class="placeholder-icon"><i class="bi" [class]="icon"></i></div>
      <h3>{{ title }} workspace</h3>
      <p>This section will be delivered in its dedicated feature branch.</p>
    </div>
  </div>`,
  styleUrl: "./team-placeholder.component.css",
})
export class TeamPlaceholderComponent {
  private readonly route = inject(ActivatedRoute);
  readonly title = this.route.snapshot.data["title"] ?? "Team";
  readonly eyebrow = this.route.snapshot.data["eyebrow"] ?? "Team workspace";
  readonly icon = this.route.snapshot.data["icon"] ?? "bi-grid";
}
