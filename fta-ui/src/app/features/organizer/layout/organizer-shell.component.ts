import { Component } from "@angular/core";
import { RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
import { OrganizerRevealDirective } from "../shared/organizer-reveal.directive";
@Component({
  selector: "app-organizer-shell",
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    OrganizerRevealDirective,
  ],
  templateUrl: "./organizer-shell.component.html",
  styleUrl: "./organizer-shell.component.css",
})
export class OrganizerShellComponent {}
