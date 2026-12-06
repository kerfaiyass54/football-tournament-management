import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute, RouterLink } from "@angular/router";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { forkJoin } from "rxjs";
import { PlayerWorkspaceApi } from "../../core/player-workspace.api";

@Component({
  selector: "app-player-details",
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: "./player-details.component.html",
  styleUrl: "./player-details.component.css",
})
export class PlayerDetailsComponent implements OnInit {
  private readonly api = inject(PlayerWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);
  loading = false;
  error = "";
  profile = {
    id: "", name: "", shirtNumber: 0, position: "", nationality: "",
    age: 0, heightCm: 0, weightKg: 0, ability: null as number | null,
    marketValue: 0, situation: "UNKNOWN", currentTeam: "",
    appearances: 0, goals: 0, assists: 0, status: "Unknown",
    averageRating: 0, minutesPlayed: 0,
  };

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const playerId = params.get("id") ?? this.actorIdentity.resolve("player", this.route.snapshot.queryParamMap.get("playerId"));
      if (!playerId) { this.error = "Open this page from your player workspace to load your registered player profile."; return; }
      this.load(playerId);
    });
  }

  label(value: string | null | undefined): string { return (value ?? "Not provided").split("_").map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()).join(" "); }

  private load(playerId: string): void {
    this.loading = true; this.error = "";
    forkJoin({ player: this.api.details(playerId), stats: this.api.statistics(playerId) }).subscribe({
      next: ({ player, stats }) => {
        this.profile = {
          id: player.id, name: player.name, shirtNumber: player.number,
          position: player.position, nationality: player.nationality,
          age: player.age, heightCm: player.height, weightKg: player.weight,
          ability: player.ability, marketValue: player.marketValue,
          situation: player.situation, currentTeam: player.teamName,
          appearances: stats.appearances, goals: stats.goals, assists: stats.assists,
          status: player.status, averageRating: stats.averageRating, minutesPlayed: stats.minutesPlayed,
        };
        this.loading = false;
      },
      error: () => { this.loading = false; this.error = "Player details or match statistics could not be loaded."; },
    });
  }
}
