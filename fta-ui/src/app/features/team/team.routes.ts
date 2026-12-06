import { Routes } from "@angular/router";
import { TeamShellComponent } from "./layout/team-shell.component";
import { TeamDashboardComponent } from "./pages/dashboard/team-dashboard.component";
import { TeamPlayersComponent } from "./pages/players/team-players.component";
import { TeamManagerComponent } from "./pages/manager/team-manager.component";
import { TeamTransfersComponent } from "./pages/transfers/team-transfers.component";
import { TeamTournamentsComponent } from "./pages/tournaments/team-tournaments.component";
import { TeamScheduleComponent } from "./pages/schedule/team-schedule.component";
import { TeamTrainingsComponent } from "./pages/trainings/team-trainings.component";
import { TeamContractsComponent } from "./pages/contracts/team-contracts.component";
import { TeamCareersComponent } from "./pages/careers/team-careers.component";
import { TeamFacilitiesComponent } from "./pages/facilities/team-facilities.component";
import { TeamUpcomingMatchesComponent } from "./pages/upcoming/team-upcoming-matches.component";
import { TeamTournamentDetailsComponent } from "./pages/tournament-details/team-tournament-details.component";
export const TEAM_ROUTES: Routes = [
  {
    path: "",
    component: TeamShellComponent,
    children: [
      { path: "", component: TeamDashboardComponent, pathMatch: "full" },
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
      { path: "tournaments/:id", component: TeamTournamentDetailsComponent },
      { path: "tournaments", component: TeamTournamentsComponent },
      { path: "contracts", component: TeamContractsComponent },
      { path: "careers", component: TeamCareersComponent },
      { path: "facilities", component: TeamFacilitiesComponent },
      { path: "upcoming", component: TeamUpcomingMatchesComponent },
      { path: "schedule", component: TeamScheduleComponent },
      {
        path: "trainings",
        component: TeamTrainingsComponent,
        pathMatch: "full",
      },
      { path: "trainings/:id", component: TeamTrainingsComponent },
    ],
  },
];
