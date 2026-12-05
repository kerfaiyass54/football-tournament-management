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
  styles: [
    `
      .workspace {
        max-width: 70rem;
        margin: 0 auto;
        padding: 2rem;
      }
      .eyebrow {
        color: #15803d;
        font-size: 0.7rem;
        font-weight: 700;
        letter-spacing: 0.12em;
      }
      h1 {
        margin: 0.5rem 0;
        color: #111827;
        font-size: clamp(1.7rem, 4vw, 2.4rem);
      }
      .intro {
        max-width: 42rem;
        color: #6b7280;
        line-height: 1.6;
      }
      .cards {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(15rem, 1fr));
        gap: 1rem;
        margin-top: 2rem;
      }
    `,
  ],
})
export class ActorHomeComponent {
  private readonly route = inject(ActivatedRoute);
  get title(): string {
    return this.route.snapshot.data["title"] ?? "Actor";
  }
}
