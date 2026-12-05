import { Routes } from "@angular/router";
import { ManagerShellComponent } from "./layout/manager-shell.component";
import { ManagerDetailsComponent } from "./pages/details/manager-details.component";
import { ManagerTeamComponent } from "./pages/team/manager-team.component";
import { ManagerCareerOffersComponent } from "./pages/career-offers/manager-career-offers.component";
import { ManagerSquadLiveComponent } from "./pages/squad-live/manager-squad-live.component";
import { ManagerCalendarLiveComponent } from "./pages/calendar-live/manager-calendar-live.component";
import { ManagerTournamentsLiveComponent } from "./pages/tournaments-live/manager-tournaments-live.component";
import { ManagerTrainingLiveComponent } from "./pages/training-live/manager-training-live.component";
export const MANAGER_ROUTES: Routes = [
  {
    path: "",
    component: ManagerShellComponent,
    children: [
      { path: "", component: ManagerDetailsComponent, pathMatch: "full" },
      { path: "details", component: ManagerDetailsComponent },
      { path: "team", component: ManagerTeamComponent },
      { path: "career", component: ManagerCareerOffersComponent },
      { path: "squad", component: ManagerSquadLiveComponent },
      { path: "calendar", component: ManagerCalendarLiveComponent },
      { path: "tournaments", component: ManagerTournamentsLiveComponent },
      { path: "training", component: ManagerTrainingLiveComponent },
    ],
  },
];
