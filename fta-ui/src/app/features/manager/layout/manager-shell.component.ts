import { Component } from "@angular/core";
import { RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
import { ManagerRevealDirective } from "../shared/manager-reveal.directive";
@Component({
  selector: "app-manager-shell",
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ManagerRevealDirective],
  templateUrl: "./manager-shell.component.html",
  styleUrl: "./manager-shell.component.css",
})
export class ManagerShellComponent {}
