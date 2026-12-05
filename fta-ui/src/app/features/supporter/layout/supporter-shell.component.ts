import { Component } from "@angular/core";
import { RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
import { OrganizerRevealDirective } from "../../organizer/shared/organizer-reveal.directive";
@Component({
  selector: "app-supporter-shell",
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    OrganizerRevealDirective,
  ],
  templateUrl: "./supporter-shell.component.html",
  styleUrl: "./supporter-shell.component.css",
})
export class SupporterShellComponent {}
