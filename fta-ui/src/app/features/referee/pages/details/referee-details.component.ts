import { Component } from "@angular/core";
@Component({
  selector: "app-referee-details",
  standalone: true,
  templateUrl: "./referee-details.component.html",
  styleUrl: "./referee-details.component.css",
})
export class RefereeDetailsComponent {
  readonly metrics = [
    {
      label: "Matches officiated",
      value: "148",
      note: "Career total",
      icon: "bi-flag",
    },
    {
      label: "Average rating",
      value: "4.9",
      note: "Supervisor feedback",
      icon: "bi-star",
    },
    {
      label: "Years active",
      value: "8",
      note: "Since 2018",
      icon: "bi-calendar2-check",
    },
    {
      label: "Upcoming duties",
      value: "03",
      note: "Next 14 days",
      icon: "bi-calendar-event",
    },
  ];
}
