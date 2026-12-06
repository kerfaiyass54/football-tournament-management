import { Routes } from "@angular/router";
import { authGuard } from "./core/auth/auth.guard";
import { LoginComponent } from "./features/auth/login.component";
import { ForbiddenComponent } from "./features/auth/forbidden.component";

export const routes: Routes = [
  { path: "", pathMatch: "full", redirectTo: "login" },
  { path: "login", component: LoginComponent },
  { path: "forbidden", component: ForbiddenComponent },
  {
    path: "team",
    canActivate: [authGuard],
    data: { roles: ["TEAM", "MANAGER", "ADMIN"] },
    loadChildren: () => import("./features/team/team.routes").then(m => m.TEAM_ROUTES),
  },
  {
    path: "admin",
    canActivate: [authGuard],
    data: { roles: ["ADMIN"] },
    loadChildren: () => import("./features/admin/admin.routes").then(m => m.ADMIN_ROUTES),
  },
  {
    path: "supporter",
    canActivate: [authGuard],
    data: { roles: ["SUPPORTER", "ADMIN"] },
    loadChildren: () => import("./features/supporter/supporter.routes").then(m => m.SUPPORTER_ROUTES),
  },
  {
    path: "player",
    canActivate: [authGuard],
    data: { roles: ["PLAYER", "MANAGER", "TEAM", "ADMIN"] },
    loadChildren: () => import("./features/player/player.routes").then(m => m.PLAYER_ROUTES),
  },
  {
    path: "manager",
    canActivate: [authGuard],
    data: { roles: ["MANAGER", "ADMIN"] },
    loadChildren: () => import("./features/manager/manager.routes").then(m => m.MANAGER_ROUTES),
  },
  {
    path: "referee",
    canActivate: [authGuard],
    data: { roles: ["REFEREE", "ADMIN"] },
    loadChildren: () => import("./features/referee/referee.routes").then(m => m.REFEREE_ROUTES),
  },
  {
    path: "organizer",
    canActivate: [authGuard],
    data: { roles: ["ORGANIZER", "ADMIN"] },
    loadChildren: () => import("./features/organizer/organizer.routes").then(m => m.ORGANIZER_ROUTES),
  },
  {
    path: "builder",
    canActivate: [authGuard],
    data: { roles: ["BUILDER", "ADMIN"] },
    loadChildren: () => import("./features/builder/builder.routes").then(m => m.BUILDER_ROUTES),
  },
  { path: "**", redirectTo: "login" },
];