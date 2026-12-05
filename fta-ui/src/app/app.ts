import { Component } from "@angular/core";
import { RouterOutlet } from "@angular/router";
import { GlobalSearchComponent } from "./shared/components/global-search/global-search.component";

@Component({
  selector: "app-root",
  standalone: true,
  imports: [RouterOutlet, GlobalSearchComponent],
  templateUrl: "./app.html",
  styleUrl: "./app.css",
})
export class App {}
