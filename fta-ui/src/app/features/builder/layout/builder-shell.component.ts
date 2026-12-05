import { Component } from "@angular/core";
import { RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
import { OrganizerRevealDirective } from "../../organizer/shared/organizer-reveal.directive";
@Component({
  selector: "app-builder-shell",
  standalone: true,
  imports: [
    RouterLink,
    RouterLinkActive,
    RouterOutlet,
    OrganizerRevealDirective,
  ],
  templateUrl: "./builder-shell.component.html",
  styleUrl: "./builder-shell.component.css",
})
export class BuilderShellComponent {}
