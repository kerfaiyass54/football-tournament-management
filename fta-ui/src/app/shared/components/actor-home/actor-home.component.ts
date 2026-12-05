import { Component, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { DataCardComponent } from "../data-card/data-card.component";

@Component({
  selector: "app-actor-home",
  standalone: true,
  imports: [DataCardComponent],
  template: `
    <section class="workspace">
      <p class="eyebrow">FOOTBALL TOURNAMENT MANAGEMENT</p>
      <h1>{{ title }}</h1>
      <p class="intro">
        Your role-specific workspace is ready. Feature modules can add their own
        workflows without coupling them to other actors.
      </p>
      <div class="cards">
        <app-data-card title="Workspace" subtitle="Role-specific operations">
          <p>
            Use this area for the {{ title.toLowerCase() }} workflows and
            dashboards.
          </p>
        </app-data-card>
        <app-data-card
          title="Shared foundation"
          subtitle="Reusable UI and models"
        >
          <p>
            Tables, cards, charts, navigation, and notifications are available
            from the shared layer.
          </p>
        </app-data-card>
      </div>
    </section>
  `,
  styleUrl: "./actor-home.component.css",
})
export class ActorHomeComponent {
  private readonly route = inject(ActivatedRoute);
  get title(): string {
    return this.route.snapshot.data["title"] ?? "Actor";
  }
}
