import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { forkJoin } from "rxjs";
import { OrganizerWorkspaceApi } from "../../core/organizer-workspace.api";

@Component({
  selector: "app-organizer-participations",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./organizer-participations.component.html",
  styleUrl: "./organizer-participations.component.css",
})
export class OrganizerParticipationsComponent implements OnInit {
  private readonly api = inject(OrganizerWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);
  tournaments: any[] = [];
  fixtures: any[] = [];
  participations: any[] = [];
  selectedTournamentId = "";
  selectedMatchId = "";
  loading = false;
  error = "";
  ngOnInit(): void {
    const organizerId = this.actorIdentity.resolve("organizer", this.route.snapshot.queryParamMap.get("organizerId"));
    if (!organizerId) { this.error = "Open player participations from your organizer workspace to review match appearances."; return; }
    this.loading = true;
    this.api.tournaments().subscribe({
      next: (rows) => {
        this.tournaments = (rows as any[] ?? []).filter((row) => String(row.organizerId) === organizerId);
        this.selectedTournamentId = String(this.tournaments[0]?.id ?? "");
        this.loadFixtures();
      },
      error: () => { this.loading = false; this.error = "Tournament list could not be loaded."; },
    });
  }
  loadFixtures(): void {
    if (!this.selectedTournamentId) { this.loading = false; return; }
    this.loading = true;
    this.api.fixtures(this.selectedTournamentId).subscribe({
      next: (rows) => {
        this.fixtures = rows ?? [];
        this.selectedMatchId = this.fixtures[0]?.id ?? "";
        this.loading = false;
        this.loadParticipations();
      },
      error: () => { this.loading = false; this.error = "Tournament matches could not be loaded."; },
    });
  }
  loadParticipations(): void {
    if (!this.selectedMatchId) { this.participations = []; return; }
    this.loading = true;
    this.api.matchParticipations(this.selectedMatchId).subscribe({
      next: (rows) => { this.participations = rows ?? []; this.loading = false; },
      error: () => { this.loading = false; this.error = "Player participations could not be loaded."; },
    });
  }
  selectTournament(id: string): void { this.selectedTournamentId = id; this.loadFixtures(); }
  selectMatch(id: string): void { this.selectedMatchId = id; this.loadParticipations(); }
  get selectedMatch(): any { return this.fixtures.find((match) => match.id === this.selectedMatchId); }
}
