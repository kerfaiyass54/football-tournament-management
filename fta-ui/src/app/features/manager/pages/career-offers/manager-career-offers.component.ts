import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ManagerDialogComponent } from "../../shared/manager-dialog.component";
import { ManagerCareer, ManagerOffer } from "../../shared/manager.models";
@Component({
  selector: "app-manager-career-offers",
  standalone: true,
  imports: [FormsModule, ManagerDialogComponent],
  templateUrl: "./manager-career-offers.component.html",
  styleUrl: "./manager-career-offers.component.css",
})
export class ManagerCareerOffersComponent {
  careers: ManagerCareer[] = [
    {
      id: "CAR-1",
      teamName: "Stuttgart United",
      competition: "Regional Premier Division",
      role: "Head Coach",
      startDate: "Jul 2024",
      endDate: "Present",
      matches: 46,
      wins: 31,
      trophies: 1,
    },
    {
      id: "CAR-2",
      teamName: "Karlsruhe Athletic",
      competition: "National League",
      role: "Head Coach",
      startDate: "Jun 2021",
      endDate: "Jun 2024",
      matches: 88,
      wins: 49,
      trophies: 2,
    },
    {
      id: "CAR-3",
      teamName: "Freiburg Academy",
      competition: "U19 Development League",
      role: "Assistant Coach",
      startDate: "Jul 2018",
      endDate: "May 2021",
      matches: 52,
      wins: 28,
      trophies: 1,
    },
  ];
  offers: ManagerOffer[] = [
    {
      id: "OFF-101",
      teamName: "Munich City FC",
      competition: "Bundesliga",
      role: "Head Coach",
      salary: 145000,
      duration: "2 years",
      sentAt: "02 Dec 2026",
      expiresAt: "2026-12-18",
      status: "Pending",
    },
    {
      id: "OFF-102",
      teamName: "Rheinland 04",
      competition: "2. Bundesliga",
      role: "Head Coach",
      salary: 98000,
      duration: "18 months",
      sentAt: "28 Nov 2026",
      expiresAt: "2026-12-12",
      status: "Pending",
    },
    {
      id: "OFF-103",
      teamName: "Dresden Athletic",
      competition: "3. Liga",
      role: "Technical Director",
      salary: 82000,
      duration: "3 years",
      sentAt: "15 Nov 2026",
      expiresAt: "2026-11-30",
      status: "Rejected",
    },
  ];
  search = "";
  statusFilter = "All";
  dialogOpen = false;
  draft = this.empty();
  get filteredOffers() {
    return this.offers.filter(
      (o) =>
        (o.teamName + " " + o.competition + " " + o.role)
          .toLowerCase()
          .includes(this.search.toLowerCase()) &&
        (this.statusFilter === "All" || o.status === this.statusFilter),
    );
  }
  get trophies() {
    return this.careers.reduce((n, c) => n + c.trophies, 0);
  }
  countOffers(s: string) {
    return this.offers.filter((o) => o.status === s).length;
  }
  empty(): ManagerOffer {
    return {
      id: "",
      teamName: "",
      competition: "",
      role: "Head Coach",
      salary: 0,
      duration: "2 years",
      sentAt: new Date().toLocaleDateString("en-GB"),
      expiresAt: "2026-12-31",
      status: "Pending",
    };
  }
  openOffer() {
    this.draft = this.empty();
    this.dialogOpen = true;
  }
  saveOffer() {
    if (!this.draft.teamName.trim()) return;
    this.offers = [
      { ...this.draft, id: "OFF-" + Date.now().toString().slice(-5) },
      ...this.offers,
    ];
    this.dialogOpen = false;
  }
  respond(o: ManagerOffer, status: "Accepted" | "Rejected") {
    this.offers = this.offers.map((x) =>
      x.id === o.id ? { ...x, status } : x,
    );
    if (
      status === "Accepted" &&
      !this.careers.some((c) => c.teamName === o.teamName)
    ) {
      this.careers = [
        {
          id: "CAR-" + Date.now(),
          teamName: o.teamName,
          competition: o.competition,
          role: o.role,
          startDate: new Date().toLocaleDateString("en-GB", {
            month: "short",
            year: "numeric",
          }),
          endDate: "Present",
          matches: 0,
          wins: 0,
          trophies: 0,
        },
        ...this.careers,
      ];
    }
  }
}
