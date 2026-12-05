import { Component } from "@angular/core";
import { RouterLink } from "@angular/router";
import { RevealDirective } from "../../shared/reveal.directive";
import { TeamStatCardComponent } from "../../shared/team-stat-card.component";

@Component({
  selector: "app-team-dashboard",
  standalone: true,
  imports: [RouterLink, RevealDirective, TeamStatCardComponent],
  templateUrl: "./team-dashboard.component.html",
  styleUrl: "./team-dashboard.component.css",
})
export class TeamDashboardComponent {}
