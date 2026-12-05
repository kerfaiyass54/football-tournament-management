import { Routes } from "@angular/router";
import { PlayerTransfersComponent } from "./pages/transfers/player-transfers.component";
import { PlayerContractsComponent } from "./pages/contracts/player-contracts.component";
import { PlayerTrainingComponent } from "./pages/training/player-training.component";
import { PlayerPerformanceComponent } from "./pages/performance/player-performance.component";
import { PlayerCalendarComponent } from "./pages/calendar/player-calendar.component";
import { PlayerShellComponent } from "./layout/player-shell.component";
import { PlayerDetailsComponent } from "./pages/details/player-details.component";
export const PLAYER_ROUTES: Routes = [
  {
    path: "",
    component: PlayerShellComponent,
    children: [
      { path: "", pathMatch: "full", redirectTo: "details" },
      { path: "details", component: PlayerDetailsComponent },
      {
        path: "transfers",
        component: PlayerTransfersComponent,
        pathMatch: "full",
      },
      { path: "transfers/:id", component: PlayerTransfersComponent },
      { path: "contracts", component: PlayerContractsComponent },
      { path: "training", component: PlayerTrainingComponent },
      { path: "performance", component: PlayerPerformanceComponent },
      { path: "calendar", component: PlayerCalendarComponent },
    ],
  },
];
