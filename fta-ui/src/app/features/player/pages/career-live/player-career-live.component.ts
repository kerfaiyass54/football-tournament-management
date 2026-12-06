import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { PlayerCareerResponse, PlayerWorkspaceApi } from "../../core/player-workspace.api";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";

@Component({
  selector: "app-player-career-live",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./player-career-live.component.html",
  styleUrl: "./player-career-live.component.css",
})
export class PlayerCareerLiveComponent implements OnInit {
  private readonly api = inject(PlayerWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly identity = inject(ActorIdentityService);
  data: PlayerCareerResponse | null = null;
  loading = false;
  error = "";
  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const id = this.identity.resolve("player", params.get("playerId"));
      
      this.loading = true;
      this.api.career(id).subscribe({
        next: (data) => { this.data = data; this.loading = false; },
        error: () => { this.loading = false; this.error = "Career history could not be loaded."; },
      });
    });
  }
}
