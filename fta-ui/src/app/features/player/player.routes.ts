import { Routes } from "@angular/router";
import { PlayerShellComponent } from "./layout/player-shell.component";
import { PlayerDetailsComponent } from "./pages/details/player-details.component";
import { PlayerTransfersComponent } from "./pages/transfers/player-transfers.component";
import { PlayerContractsComponent } from "./pages/contracts/player-contracts.component";
import { PlayerTrainingComponent } from "./pages/training/player-training.component";
import { PlayerPerformanceComponent } from "./pages/performance/player-performance.component";
import { PlayerCareerLiveComponent } from "./pages/career-live/player-career-live.component";
import { PlayerInjuriesLiveComponent } from "./pages/injuries-live/player-injuries-live.component";
import { PlayerCalendarLiveComponent } from "./pages/calendar-live/player-calendar-live.component";

export const PLAYER_ROUTES: Routes = [{
  path: "",
  component: PlayerShellComponent,
  children: [
    { path: "", pathMatch: "full", redirectTo: "details" },
    { path: "details", component: PlayerDetailsComponent },
    { path: "transfers", component: PlayerTransfersComponent },
    { path: "transfers/:id", component: PlayerTransfersComponent },
    { path: "contracts", component: PlayerContractsComponent },
    { path: "training", component: PlayerTrainingComponent },
    { path: "performance", component: PlayerPerformanceComponent },
    { path: "career", component: PlayerCareerLiveComponent },
    { path: "injuries", component: PlayerInjuriesLiveComponent },
    { path: "calendar", component: PlayerCalendarLiveComponent },
  ],
}];
