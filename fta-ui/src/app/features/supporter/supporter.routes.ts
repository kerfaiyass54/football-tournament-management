import { Routes } from "@angular/router";
import { SupporterShellComponent } from "./layout/supporter-shell.component";
import { SupporterTournamentsLiveComponent } from "./pages/tournaments-live/supporter-tournaments-live.component";
import { SupporterMatchesLiveComponent } from "./pages/matches-live/supporter-matches-live.component";
import { SupporterTeamsComponent } from "./pages/teams/supporter-teams.component";
import { SupporterTicketsLiveComponent } from "./pages/tickets-live/supporter-tickets-live.component";
import { SupporterDetailsComponent } from "./pages/details/supporter-details.component";
export const SUPPORTER_ROUTES: Routes = [{
  path: "", component: SupporterShellComponent, children: [
    { path: "", pathMatch: "full", redirectTo: "details" },
    { path: "details", component: SupporterDetailsComponent },
    { path: "tournaments", component: SupporterTournamentsLiveComponent },
    { path: "matches", component: SupporterMatchesLiveComponent },
    { path: "teams", component: SupporterTeamsComponent },
    { path: "tickets", component: SupporterTicketsLiveComponent },
  ],
}];
