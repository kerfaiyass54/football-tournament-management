import { Routes } from "@angular/router";
import { AdminShellComponent } from "./layout/admin-shell.component";
import { DetailsStats } from "./details-stats/details-stats";
import { PlayersManage } from "./players-manage/players-manage";
import { TeamsManage } from "./teams-manage/teams-manage";
import { ManagersManage } from "./managers-manage/managers-manage";
import { RefereesManage } from "./referees-manage/referees-manage";
import { OrganizersManage } from "./organizers-manage/organizers-manage";
import { SupportersManage } from "./supporters-manage/supporters-manage";
import { BuildersManage } from "./builders-manage/builders-manage";
import { LocationsManage } from "./locations-manage/locations-manage";
import { UsersManage } from "./users-manage/users-manage";
export const ADMIN_ROUTES: Routes = [{
  path: "", component: AdminShellComponent, children: [
    { path: "", pathMatch: "full", component: DetailsStats },
    { path: "players", component: PlayersManage },
    { path: "teams", component: TeamsManage },
    { path: "managers", component: ManagersManage },
    { path: "referees", component: RefereesManage },
    { path: "organizers", component: OrganizersManage },
    { path: "supporters", component: SupportersManage },
    { path: "builders", component: BuildersManage },
    { path: "locations", component: LocationsManage },
    { path: "users", component: UsersManage },
    { path: "**", redirectTo: "" },
  ],
}];
