import { Component } from "@angular/core";
import { RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
import { OrganizerRevealDirective } from "../../organizer/shared/organizer-reveal.directive";
@Component({
  selector: "app-team-shell",
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    OrganizerRevealDirective,
  ],
  templateUrl: "./team-shell.component.html",
  styleUrl: "./team-shell.component.css",
})
export class TeamShellComponent {}
