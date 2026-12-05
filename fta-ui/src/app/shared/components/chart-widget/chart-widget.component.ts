import { Component, Input } from "@angular/core";

export interface ChartDatum {
  label: string;
  value: number;
}

@Component({
  selector: "app-chart-widget",
  standalone: true,
  template: `
    <div class="chart" role="img" [attr.aria-label]="title">
      @for (item of data; track item.label) {
        <div class="bar-row">
          <span class="bar-label">{{ item.label }}</span>
          <div class="bar-track">
            <div class="bar" [style.width.%]="width(item.value)"></div>
          </div>
          <strong>{{ item.value }}</strong>
        </div>
      } @empty {
        <p class="empty">No chart data available.</p>
      }
    </div>
  `,
  styleUrl: "./chart-widget.component.css",
})
export class ChartWidgetComponent {
  @Input() title = "Statistics";
  @Input() data: ChartDatum[] = [];
  width(value: number): number {
    const max = Math.max(1, ...this.data.map((item) => item.value));
    return Math.max(0, Math.min(100, (value / max) * 100));
  }
}
