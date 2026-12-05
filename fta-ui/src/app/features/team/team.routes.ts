import { Routes } from "@angular/router";
import { TeamShellComponent } from "./layout/team-shell.component";
import { DetailsPage } from "./details-page/details-page";
import { TeamDashboardComponent } from "./pages/dashboard/team-dashboard.component";
import { TeamPlayersComponent } from "./pages/players/team-players.component";
import { TeamManagerComponent } from "./pages/manager/team-manager.component";
import { TeamTransfersComponent } from "./pages/transfers/team-transfers.component";
import { TeamTournamentsComponent } from "./pages/tournaments/team-tournaments.component";
import { TeamScheduleComponent } from "./pages/schedule/team-schedule.component";
import { TeamTrainingsComponent } from "./pages/trainings/team-trainings.component";
import { TeamFacilitiesComponent } from "./pages/facilities/team-facilities.component";
export const TEAM_ROUTES: Routes = [
  {
    path: "",
    component: TeamShellComponent,
    children: [
      { path: "", component: TeamDashboardComponent, pathMatch: "full" },
      { path: "details", component: DetailsPage },
      { path: "details/:id", component: DetailsPage },
      { path: "players", component: TeamPlayersComponent },
      { path: "players/:id", component: TeamPlayersComponent },
      { path: "manager", component: TeamManagerComponent },
      {
        path: "transfers",
        component: TeamTransfersComponent,
        pathMatch: "full",
      },
      { path: "transfers/:id", component: TeamTransfersComponent },
      { path: "manager/:id", component: TeamManagerComponent },
      { path: "transfers", component: TeamTransfersComponent },
      { path: "tournaments", component: TeamTournamentsComponent },
      { path: "schedule", component: TeamScheduleComponent },
      {
        path: "trainings",
        component: TeamTrainingsComponent,
        pathMatch: "full",
      },
      { path: "trainings/:id", component: TeamTrainingsComponent },
      { path: "buildings", component: TeamFacilitiesComponent },
    ],
  },
];
