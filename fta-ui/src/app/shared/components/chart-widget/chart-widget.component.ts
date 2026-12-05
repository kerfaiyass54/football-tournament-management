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
  styles: [
    `
      .chart {
        display: grid;
        gap: 0.85rem;
      }
      .bar-row {
        display: grid;
        grid-template-columns: minmax(5rem, 7rem) 1fr 2.5rem;
        align-items: center;
        gap: 0.75rem;
      }
      .bar-label {
        overflow: hidden;
        color: #4b5563;
        font-size: 0.8rem;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .bar-track {
        height: 0.65rem;
        overflow: hidden;
        border-radius: 999px;
        background: #eef2f7;
      }
      .bar {
        height: 100%;
        border-radius: inherit;
        background: #16a34a;
        transition: width 0.25s ease;
      }
      strong {
        color: #111827;
        font-size: 0.8rem;
        text-align: right;
      }
      .empty {
        color: #6b7280;
      }
    `,
  ],
})
export class ChartWidgetComponent {
  @Input() title = "Statistics";
  @Input() data: ChartDatum[] = [];
  width(value: number): number {
    const max = Math.max(1, ...this.data.map((item) => item.value));
    return Math.max(0, Math.min(100, (value / max) * 100));
  }
}
