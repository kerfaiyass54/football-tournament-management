import { Component } from "@angular/core";
@Component({
  selector: "app-supporters-manage",
  standalone: true,
  templateUrl: "./supporters-manage.html",
  styleUrl: "./supporters-manage.css",
})
export class SupportersManage {
  readonly supporters = [
    {
      id: "SUP-0001",
      name: "Anna Keller",
      city: "Stuttgart",
      country: "Germany",
      favorite: "Stuttgart United",
      tickets: 12,
      status: "Active",
    },
    {
      id: "SUP-0018",
      name: "David Braun",
      city: "Esslingen",
      country: "Germany",
      favorite: "Riverside FC",
      tickets: 7,
      status: "Active",
    },
    {
      id: "SUP-0042",
      name: "Mia Schneider",
      city: "Ludwigsburg",
      country: "Germany",
      favorite: "Northside Athletic",
      tickets: 0,
      status: "Restricted",
    },
  ];
}
