import { Component } from "@angular/core";
@Component({
  selector: "app-builder-details-page",
  standalone: true,
  templateUrl: "./details-page.html",
  styleUrl: "./details-page.css",
})
export class DetailsPage {
  readonly profile = {
    name: "Alex Morgan",
    company: "ArenaWorks GmbH",
    expertise: "Venue infrastructure specialist",
    email: "operations@arenaworks.example",
    phone: "+49 711 555 0108",
    region: "Baden-Württemberg",
    years: 12,
    certification: "Sports Facility Level A",
    status: "Verified provider",
  };
  readonly metrics = [
    {
      label: "Managed venues",
      value: "14",
      note: "Stadiums and fields",
      icon: "bi-building",
    },
    {
      label: "Active projects",
      value: "08",
      note: "Across the region",
      icon: "bi-kanban",
    },
    {
      label: "Inspections due",
      value: "03",
      note: "Next 30 days",
      icon: "bi-clipboard-check",
    },
    {
      label: "Compliance",
      value: "100%",
      note: "Documents current",
      icon: "bi-shield-check",
    },
  ];
}
