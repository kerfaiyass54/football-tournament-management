import { Component } from "@angular/core";
@Component({
  selector: "app-builders-manage",
  standalone: true,
  templateUrl: "./builders-manage.html",
  styleUrl: "./builders-manage.css",
})
export class BuildersManage {
  readonly builders = [
    {
      id: "BLD-0108",
      name: "Alex Morgan",
      company: "ArenaWorks GmbH",
      expertise: "Stadium infrastructure",
      venues: 14,
      projects: 8,
      status: "Verified",
    },
    {
      id: "BLD-0124",
      name: "Lena Fischer",
      company: "PitchPro Services",
      expertise: "Pitch maintenance",
      venues: 9,
      projects: 5,
      status: "Verified",
    },
    {
      id: "BLD-0141",
      name: "Mark Weber",
      company: "SportBuild Süd",
      expertise: "Facility operations",
      venues: 6,
      projects: 3,
      status: "Compliance due",
    },
  ];
}
