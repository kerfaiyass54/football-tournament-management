import { Component } from "@angular/core";
import { RouterLink, RouterLinkActive, RouterOutlet } from "@angular/router";
@Component({
  selector: "app-supporter-shell",
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: "./supporter-shell.component.html",
  styleUrl: "./supporter-shell.component.css",
})
export class SupporterShellComponent {}
