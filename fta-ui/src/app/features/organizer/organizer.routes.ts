import { Routes } from "@angular/router";
import { OrganizerShellComponent } from "./layout/organizer-shell.component";
import { OrganizerDetailsComponent } from "./pages/details/organizer-details.component";
import { OrganizerTournamentsComponent } from "./pages/tournaments/organizer-tournaments.component";
import { OrganizerRefereesComponent } from "./pages/referees/organizer-referees.component";
import { OrganizerScheduleLiveComponent } from "./pages/schedule-live/organizer-schedule-live.component";
import { OrganizerTeamsComponent } from "./pages/teams/organizer-teams.component";
import { OrganizerMatchesTicketingComponent } from "./pages/matches-ticketing/organizer-matches-ticketing.component";
import { OrganizerRefereeAssignmentsComponent } from "./pages/referee-assignments/organizer-referee-assignments.component";
import { OrganizerParticipationsComponent } from "./pages/participations/organizer-participations.component";

export const ORGANIZER_ROUTES: Routes = [{
  path: "",
  component: OrganizerShellComponent,
  children: [
    { path: "", component: OrganizerDetailsComponent, pathMatch: "full" },
    { path: "details", component: OrganizerDetailsComponent },
    { path: "tournaments", component: OrganizerTournamentsComponent },
    { path: "teams", component: OrganizerTeamsComponent },
    { path: "referees", component: OrganizerRefereesComponent },
    { path: "calendar", component: OrganizerScheduleLiveComponent },
    { path: "schedule", redirectTo: "calendar", pathMatch: "full" },
    { path: "matches", component: OrganizerMatchesTicketingComponent },
    { path: "matches-tickets", redirectTo: "matches", pathMatch: "full" },
    { path: "referee-assignments", component: OrganizerRefereeAssignmentsComponent },
    { path: "participations", component: OrganizerParticipationsComponent },
  ],
}];
