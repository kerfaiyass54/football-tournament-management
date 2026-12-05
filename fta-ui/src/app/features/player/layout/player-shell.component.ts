import { Component } from "@angular/core";
import { RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
import { OrganizerRevealDirective } from "../../organizer/shared/organizer-reveal.directive";
@Component({
  selector: "app-player-shell",
  standalone: true,
  imports: [
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    OrganizerRevealDirective,
  ],
  templateUrl: "./player-shell.component.html",
  styleUrl: "./player-shell.component.css",
})
export class PlayerShellComponent {}
