import { Component, Input } from "@angular/core";
import { RouterLink, RouterLinkActive } from "@angular/router";

export interface SidebarLink {
  label: string;
  route: string;
}

@Component({
  selector: "app-sidebar",
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  templateUrl: "./sidebar.component.html",
  styleUrl: "./sidebar.component.css",
})
export class SidebarComponent {
  @Input() links: SidebarLink[] = [];
}
