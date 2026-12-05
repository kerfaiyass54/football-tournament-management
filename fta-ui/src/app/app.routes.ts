import { Routes } from "@angular/router";

export const routes: Routes = [
  { path: "", pathMatch: "full", redirectTo: "admin" },
  {
    path: "team",
    loadChildren: () =>
      import("./features/team/team.routes").then((m) => m.TEAM_ROUTES),
  },
  {
    path: "admin",
    loadChildren: () =>
      import("./features/admin/admin.routes").then((m) => m.ADMIN_ROUTES),
  },
  {
    path: "supporter",
    loadChildren: () =>
      import("./features/supporter/supporter.routes").then(
        (m) => m.SUPPORTER_ROUTES,
      ),
  },
  {
    path: "player",
    loadChildren: () =>
      import("./features/player/player.routes").then((m) => m.PLAYER_ROUTES),
  },
  {
    path: "manager",
    loadChildren: () =>
      import("./features/manager/manager.routes").then((m) => m.MANAGER_ROUTES),
  },
  {
    path: "referee",
    loadChildren: () =>
      import("./features/referee/referee.routes").then((m) => m.REFEREE_ROUTES),
  },
  {
    path: "organizer",
    loadChildren: () =>
      import("./features/organizer/organizer.routes").then(
        (m) => m.ORGANIZER_ROUTES,
      ),
  },
  {
    path: "builder",
    loadChildren: () =>
      import("./features/builder/builder.routes").then((m) => m.BUILDER_ROUTES),
  },
  { path: "**", redirectTo: "admin" },
];
