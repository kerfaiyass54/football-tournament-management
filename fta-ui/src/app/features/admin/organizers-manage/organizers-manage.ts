import { Component } from "@angular/core";
@Component({
  selector: "app-organizers-manage",
  standalone: true,
  templateUrl: "./organizers-manage.html",
  styleUrl: "./organizers-manage.css",
})
export class OrganizersManage {
  readonly organizers = [
    {
      id: "ORG-001",
      name: "Alexandra Morgan",
      organization: "Continental Football Association",
      region: "Baden-Württemberg",
      tournaments: 8,
      teams: 64,
      status: "Verified",
    },
    {
      id: "ORG-014",
      name: "Markus Vogel",
      organization: "North District Sports",
      region: "Bavaria",
      tournaments: 3,
      teams: 28,
      status: "Verified",
    },
    {
      id: "ORG-022",
      name: "Nina Schneider",
      organization: "Regional Youth League",
      region: "Hesse",
      tournaments: 2,
      teams: 16,
      status: "Pending",
    },
  ];
}
