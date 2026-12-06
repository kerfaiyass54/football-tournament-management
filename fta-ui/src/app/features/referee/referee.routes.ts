import { Routes } from "@angular/router";
import { RefereeShellComponent } from "./layout/referee-shell.component";
import { CalendarPage } from "./calendar-page/calendar-page";
import { RefereeDetailsComponent } from "./pages/details/referee-details.component";
import { RefereeUpcomingMatchesComponent } from "./pages/upcoming-matches/referee-upcoming-matches.component";
import { RefereeTournamentsComponent } from "./pages/tournaments/referee-tournaments.component";
import { RefereeMatchesComponent } from "./pages/matches/referee-matches.component";
import { RefereeMatchdayComponent } from "./pages/matchday/referee-matchday.component";\nimport { RefereeParticipationsPage } from "./participations-page/participations-page";

export const REFEREE_ROUTES: Routes = [
  {
    path: "",
    component: RefereeShellComponent,
    children: [
      { path: "", pathMatch: "full", redirectTo: "details" },
      { path: "details", component: RefereeDetailsComponent },
      { path: "upcoming-matches", component: RefereeUpcomingMatchesComponent },
      { path: "tournaments", component: RefereeTournamentsComponent },
      { path: "matches", component: RefereeMatchesComponent },\n      { path: "participations", component: RefereeParticipationsPage },
      { path: "matchday", component: RefereeMatchdayComponent },
      { path: "calendar", component: CalendarPage },
      { path: "**", redirectTo: "details" },
    ],
  },
];
