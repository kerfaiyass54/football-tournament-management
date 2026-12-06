import { Routes } from "@angular/router";
import { BuilderShellComponent } from "./layout/builder-shell.component";
import { DetailsPage } from "./details-page/details-page";
import { StadiumsPage } from "./stadiums-page/stadiums-page";
import { FieldsPage } from "./fields-page/fields-page";
import { OperationsPage } from "./operations-page/operations-page";
import { BuilderCalendarPage } from "./calendar-page/calendar-page";

export const BUILDER_ROUTES: Routes = [
  {
    path: "",
    component: BuilderShellComponent,
    children: [
      { path: "", pathMatch: "full", redirectTo: "details" },
      { path: "details", component: DetailsPage },
      { path: "stadiums", component: StadiumsPage },
      { path: "fields", component: FieldsPage },
      { path: "operations", component: OperationsPage },
      { path: "calendar", component: BuilderCalendarPage },
      { path: "calendar", component: BuilderCalendarPage },
      { path: "**", redirectTo: "details" },
    ],
  },
];
