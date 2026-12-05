import { Routes } from "@angular/router";
import { ManagerShellComponent } from "./layout/manager-shell.component";
import { ManagerDetailsComponent } from "./pages/details/manager-details.component";
import { ManagerTeamComponent } from "./pages/team/manager-team.component";
import { ManagerCareerOffersComponent } from "./pages/career-offers/manager-career-offers.component";
import { ManagerSquadComponent } from "./pages/squad/manager-squad.component";
import { ManagerCalendarComponent } from "./pages/calendar/manager-calendar.component";
import { ManagerTournamentsComponent } from "./pages/tournaments/manager-tournaments.component";
export const MANAGER_ROUTES: Routes = [
  {
    path: "",
    component: ManagerShellComponent,
    children: [
      { path: "", component: ManagerDetailsComponent, pathMatch: "full" },
      { path: "details", component: ManagerDetailsComponent },
      { path: "team", component: ManagerTeamComponent },
      { path: "career", component: ManagerCareerOffersComponent },
      { path: "squad", component: ManagerSquadComponent },
      { path: "calendar", component: ManagerCalendarComponent },
      { path: "tournaments", component: ManagerTournamentsComponent },
    ],
  },
];
