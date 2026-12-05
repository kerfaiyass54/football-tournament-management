import { Component } from "@angular/core";
@Component({
  selector: "app-managers-manage",
  standalone: true,
  templateUrl: "./managers-manage.html",
  styleUrl: "./managers-manage.css",
})
export class ManagersManage {
  readonly managers = [
    {
      id: "MGR-001",
      name: "Julian Meyer",
      birth: 1982,
      nationality: "German",
      career: "Head coach · 12 years",
      teams: 1,
      status: "Active",
    },
    {
      id: "MGR-014",
      name: "Oliver Brandt",
      birth: 1978,
      nationality: "German",
      career: "Senior coach · 16 years",
      teams: 2,
      status: "Active",
    },
    {
      id: "MGR-022",
      name: "Thomas Keller",
      birth: 1985,
      nationality: "Swiss",
      career: "Assistant coach · 9 years",
      teams: 1,
      status: "Under review",
    },
  ];
}
