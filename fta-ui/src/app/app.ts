import { Component, inject } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { GlobalSearchComponent } from "./shared/components/global-search/global-search.component";
import { AuthService } from "./core/auth/auth.service";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet, GlobalSearchComponent],
  templateUrl: "./app.html",
  styleUrl: "./app.css",
})
export class App {
  readonly auth = inject(AuthService);
}