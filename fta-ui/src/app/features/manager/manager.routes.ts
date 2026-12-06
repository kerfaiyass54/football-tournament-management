import { Routes } from "@angular/router";
import { ManagerShellComponent } from "./layout/manager-shell.component";
import { ManagerDetailsComponent } from "./pages/details/manager-details.component";
import { ManagerTeamLiveComponent } from "./pages/team-live/manager-team-live.component";
import { ManagerCareerOffersComponent } from "./pages/career-offers/manager-career-offers.component";
import { ManagerSquadLiveComponent } from "./pages/squad-live/manager-squad-live.component";
import { ManagerCalendarLiveComponent } from "./pages/calendar-live/manager-calendar-live.component";
import { ManagerTournamentsLiveComponent } from "./pages/tournaments-live/manager-tournaments-live.component";
import { ManagerTrainingLiveComponent } from "./pages/training-live/manager-training-live.component";
import { ManagerNewsComponent } from "./pages/news/manager-news.component";

export const MANAGER_ROUTES: Routes = [
  {
    path: "",
    component: ManagerShellComponent,
    children: [
      { path: "", component: ManagerDetailsComponent, pathMatch: "full" },
      { path: "details", component: ManagerDetailsComponent },
      { path: "team", component: ManagerTeamLiveComponent },
      { path: "career", component: ManagerCareerOffersComponent },
      { path: "squad", component: ManagerSquadLiveComponent },
      { path: "training", component: ManagerTrainingLiveComponent },
      { path: "tournaments", component: ManagerTournamentsLiveComponent },
      { path: "calendar", component: ManagerCalendarLiveComponent },
      { path: "news", component: ManagerNewsComponent },
    ],
  },
];
