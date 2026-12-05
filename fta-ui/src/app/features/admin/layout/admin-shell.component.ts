import { Component } from "@angular/core";
import { RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
import { OrganizerRevealDirective } from "../../organizer/shared/organizer-reveal.directive";
@Component({
  selector: "app-admin-shell",
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    OrganizerRevealDirective,
  ],
  templateUrl: "./admin-shell.component.html",
  styleUrl: "./admin-shell.component.css",
})
export class AdminShellComponent {}
