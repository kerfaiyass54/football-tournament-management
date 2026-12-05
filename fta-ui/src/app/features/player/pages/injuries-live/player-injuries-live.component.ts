import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { PlayerWorkspaceApi } from "../../core/player-workspace.api";

@Component({
  selector: "app-player-injuries-live",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./player-injuries-live.component.html",
  styleUrl: "./player-injuries-live.component.css",
})
export class PlayerInjuriesLiveComponent implements OnInit {
  private readonly api = inject(PlayerWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  injuries: any[] = [];
  loading = false;
  error = "";
  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const id = params.get("playerId");
      if (!id) { this.error = "Open the injury history with a playerId query parameter."; return; }
      this.loading = true;
      this.api.injuries(id).subscribe({
        next: (items) => { this.injuries = items ?? []; this.loading = false; },
        error: () => { this.loading = false; this.error = "Injury records could not be loaded."; },
      });
    });
  }
  get totalDays(): number { return this.injuries.reduce((sum, injury) => sum + Number(injury.duration ?? 0), 0); }
}
