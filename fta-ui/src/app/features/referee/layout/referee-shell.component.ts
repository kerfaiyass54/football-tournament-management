import { Component } from "@angular/core";
import { RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
import { OrganizerRevealDirective } from "../../organizer/shared/organizer-reveal.directive";
@Component({
  selector: "app-referee-shell",
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    OrganizerRevealDirective,
  ],
  templateUrl: "./referee-shell.component.html",
  styleUrl: "./referee-shell.component.css",
})
export class RefereeShellComponent {}
