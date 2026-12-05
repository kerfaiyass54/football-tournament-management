import { Component, Input } from "@angular/core";

@Component({
  selector: "app-team-stat-card",
  standalone: true,
  template: `<article class="stat-card">
    <div class="stat-top">
      <span>{{ label }}</span><span
        class="stat-icon"
        [class]="'stat-icon ' + tone"
        ><i class="bi" [class]="icon"></i
      ></span>
    </div>
    <strong>{{ value }}</strong><small>{{ trend }}</small>
  </article>`,
  styleUrl: "./team-stat-card.component.css",
})
export class TeamStatCardComponent {
  @Input() label = "";
  @Input() value = "";
  @Input() trend = "";
  @Input() icon = "bi-activity";
  @Input() tone = "lime";
}
