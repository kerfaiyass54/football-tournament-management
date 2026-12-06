import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { PlayerTimelineEntry, PlayerWorkspaceApi } from "../../core/player-workspace.api";

@Component({
  selector: "app-player-calendar-live",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./player-calendar-live.component.html",
  styleUrl: "./player-calendar-live.component.css",
})
export class PlayerCalendarLiveComponent implements OnInit {
  private readonly api = inject(PlayerWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  entries: PlayerTimelineEntry[] = [];
  loading = false;
  error = "";
  filter = "ALL";
  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const id = params.get("playerId");
      if (!id) { this.error = "Open your calendar with a playerId query parameter."; return; }
      this.loading = true;
      this.api.calendar(id).subscribe({
        next: (entries) => { this.entries = entries ?? []; this.loading = false; },
        error: () => { this.loading = false; this.error = "Your team calendar could not be loaded."; },
      });
    });
  }
  get filtered(): PlayerTimelineEntry[] { return this.entries.filter((entry) => this.filter === "ALL" || entry.kind === this.filter); }
}
