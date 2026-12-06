import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { forkJoin } from "rxjs";
import { OrganizerWorkspaceApi } from "../../core/organizer-workspace.api";

interface TournamentOption { id: string; name: string; }
interface RefereeOption { id: string; name: string; level: string; }

@Component({
  selector: "app-organizer-referee-assignments",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./organizer-referee-assignments.component.html",
  styleUrl: "./organizer-referee-assignments.component.css",
})
export class OrganizerRefereeAssignmentsComponent implements OnInit {
  private readonly api = inject(OrganizerWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);
  tournaments: TournamentOption[] = [];
  referees: RefereeOption[] = [];
  matches: any[] = [];
  selectedTournamentId = "";
  selectedRefereeIds: Record<string, string> = {};
  loading = false;
  assigningId = "";
  error = "";
  success = "";

  ngOnInit(): void {
    const organizerId = this.actorIdentity.resolve("organizer", this.route.snapshot.queryParamMap.get("organizerId"));
    if (!organizerId) { this.error = "Open referee assignments with an organizerId query parameter."; return; }
    this.loading = true;
    forkJoin({ tournaments: this.api.tournaments(), referees: this.api.referees() }).subscribe({
      next: ({ tournaments, referees }) => {
        this.tournaments = (tournaments as any[] ?? []).filter((row) => String(row.organizerId) === organizerId).map((row) => ({ id: String(row.id), name: row.name }));
        const page = referees as any;
        const rows = Array.isArray(page) ? page : page?.content ?? [];
        this.referees = rows.map((row: any) => ({ id: String(row.id), name: row.name, level: row.level ?? row.licenseLevel ?? "Official" }));
        this.selectedTournamentId = this.tournaments[0]?.id ?? "";
        this.loading = false;
        this.loadMatches();
      },
      error: () => { this.loading = false; this.error = "Tournaments or referee directory could not be loaded."; },
    });
  }

  loadMatches(): void {
    if (!this.selectedTournamentId) { this.matches = []; return; }
    this.loading = true;
    this.api.fixtures(this.selectedTournamentId).subscribe({
      next: (matches: any[]) => {
        this.matches = matches ?? [];
        for (const match of this.matches) if (match.refereeId) this.selectedRefereeIds[match.id] = match.refereeId;
        this.loading = false;
      },
      error: () => { this.loading = false; this.error = "Tournament fixtures could not be loaded."; },
    });
  }

  assign(match: any): void {
    const refereeId = this.selectedRefereeIds[match.id];
    if (!refereeId || this.assigningId) return;
    this.assigningId = match.id; this.error = ""; this.success = "";
    this.api.assignReferee(match.id, refereeId).subscribe({
      next: () => { this.assigningId = ""; this.success = "Referee assignment saved."; this.loadMatches(); },
      error: () => { this.assigningId = ""; this.error = "Referee assignment was rejected. Check the referee availability and match status."; },
    });
  }
}
