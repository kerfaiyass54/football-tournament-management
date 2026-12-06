import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { RefereeMatchDetails, RefereeWorkspaceApi } from "../../core/referee-workspace.api";

interface PlayerOption { id: string; name: string; number: number | null; position: string; teamId: string; teamName: string; }
interface ParticipationDraft { participated: boolean; minutesPlayed: number; rating: number; goals: number; assists: number; cards: string; }

@Component({
  selector: "app-referee-matchday",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./referee-matchday.component.html",
  styleUrl: "./referee-matchday.component.css",
})
export class RefereeMatchdayComponent implements OnInit {
  private readonly api = inject(RefereeWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);
  private readonly actorIdentity = inject(ActorIdentityService);
  refereeId = "";
  matches: RefereeMatchDetails[] = [];
  selectedMatchId = "";
  events: any[] = [];
  participationDrafts: Record<string, ParticipationDraft> = {};
  savedParticipationIds = new Set<string>();
  loading = false;
  actionPending = false;
  error = "";
  success = "";
  eventDraft = {
    type: "FOUL", period: "FIRST_HALF", minute: 1, addedTime: 0,
    description: "", decision: "CONFIRMED" as "CONFIRMED" | "REJECTED" | "PENDING",
    teamId: "", playerId: "", relatedPlayerId: "",
  };


  label(value: string | null | undefined): string {
    return (value ?? "").split("_").map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase()).join(" ");
  }

  ngOnInit(): void {
    this.refereeId = this.actorIdentity.resolve("referee", this.actorIdentity.resolve("referee", this.route.snapshot.queryParamMap.get("refereeId"))) ?? "";
    if (!this.refereeId) { this.error = "Open matchday operations from your referee workspace to manage an assigned fixture."; return; }
    this.loadMatches();
  }

  get selectedMatch(): RefereeMatchDetails | undefined { return this.matches.find((match) => match.id === this.selectedMatchId); }
  get players(): PlayerOption[] {
    const match = this.selectedMatch;
    if (!match) return [];
    return [
      ...match.homePlayers.map((player) => ({ ...player, teamId: match.homeTeamId, teamName: match.homeTeamName })),
      ...match.awayPlayers.map((player) => ({ ...player, teamId: match.awayTeamId, teamName: match.awayTeamName })),
    ];
  }
  get teamOptions(): { id: string; name: string }[] {
    const match = this.selectedMatch;
    return match ? [{ id: match.homeTeamId, name: match.homeTeamName }, { id: match.awayTeamId, name: match.awayTeamName }] : [];
  }
  get eventPlayers(): PlayerOption[] { return this.players.filter((player) => !this.eventDraft.teamId || player.teamId === this.eventDraft.teamId); }

  loadMatches(): void {
    this.loading = true; this.error = "";
    this.api.assignedMatches(this.refereeId).subscribe({
      next: (matches) => {
        this.matches = matches ?? [];
        const requested = this.route.snapshot.queryParamMap.get("matchId");
        this.selectedMatchId = requested && this.matches.some((match) => match.id === requested)
          ? requested : (this.matches.find((match) => match.status === "IN_PROGRESS")?.id ?? this.matches.find((match) => match.status === "SCHEDULED")?.id ?? this.matches[0]?.id ?? "");
        this.loading = false;
        this.selectMatch(this.selectedMatchId);
      },
      error: () => { this.loading = false; this.error = "Assigned matches could not be loaded."; },
    });
  }

  selectMatch(matchId: string): void {
    this.selectedMatchId = matchId;
    const match = this.selectedMatch;
    this.events = [];
    this.participationDrafts = {};
    this.savedParticipationIds = new Set<string>();
    if (!match) return;
    for (const player of this.players) this.participationDrafts[player.id] = {
      participated: false, minutesPlayed: 90, rating: 6, goals: 0, assists: 0, cards: "",
    };
    this.eventDraft.teamId = match.homeTeamId;
    this.eventDraft.playerId = "";
    this.eventDraft.relatedPlayerId = "";
    this.api.events(match.id).subscribe({ next: (events) => this.events = events ?? [], error: () => this.error = "Match event history could not be loaded." });
    this.api.participations(match.id).subscribe({
      next: (rows: any[]) => {
        for (const row of rows ?? []) {
          const draft = this.participationDrafts[row.playerId];
          if (!draft) continue;
          this.savedParticipationIds.add(row.playerId);
          Object.assign(draft, { participated: true, minutesPlayed: row.minutesPlayed ?? 90, rating: row.rating ?? 6, goals: row.goals ?? 0, assists: row.assists ?? 0, cards: (row.cards ?? []).join(", ") });
        }
      },
      error: () => this.error = "Saved player participations could not be loaded.",
    });
  }

  startMatch(): void {
    const match = this.selectedMatch;
    if (!match || this.actionPending) return;
    this.actionPending = true; this.error = ""; this.success = "";
    this.api.startMatch(match.id).subscribe({
      next: () => { this.actionPending = false; this.success = "Match started. You can now record official events."; this.loadMatches(); },
      error: () => { this.actionPending = false; this.error = "Match could not be started. Confirm it is scheduled and assigned to you."; },
    });
  }

  recordEvent(): void {
    const match = this.selectedMatch;
    if (!match || match.status !== "IN_PROGRESS" || this.actionPending || !this.eventDraft.description.trim()) return;
    this.actionPending = true; this.error = ""; this.success = "";
    const request = {
      ...this.eventDraft,
      refereeId: this.refereeId,
      teamId: this.eventDraft.teamId || undefined,
      playerId: this.eventDraft.playerId || undefined,
      relatedPlayerId: this.eventDraft.relatedPlayerId || undefined,
      metadata: {},
    };
    this.api.recordEvent(match.id, request).subscribe({
      next: () => {
        this.actionPending = false; this.success = "Official match event recorded.";
        this.eventDraft.description = ""; this.eventDraft.playerId = ""; this.eventDraft.relatedPlayerId = "";
        this.refreshEvents();
      },
      error: () => { this.actionPending = false; this.error = "Event was rejected. Verify the match state and selected team/player."; },
    });
  }

  saveParticipations(): void {
    const match = this.selectedMatch;
    if (!match || this.actionPending) return;
    const selected = this.players.filter((player) => this.participationDrafts[player.id]?.participated && !this.savedParticipationIds.has(player.id));
    if (!selected.length) { this.error = "Select at least one player without an existing participation record."; return; }
    this.actionPending = true; this.error = ""; this.success = "";
    const requests = selected.map((player) => {
      const draft = this.participationDrafts[player.id];
      return {
        refereeId: this.refereeId, playerId: player.id, minutesPlayed: draft.minutesPlayed,
        rating: draft.rating, goals: draft.goals, assists: draft.assists,
        cards: draft.cards.split(",").map((card) => card.trim()).filter(Boolean),
      };
    });
    this.api.saveParticipations(match.id, requests).subscribe({
      next: () => { this.actionPending = false; for (const player of selected) this.savedParticipationIds.add(player.id); this.success = "Player participations and ratings saved."; },
      error: () => { this.actionPending = false; this.error = "Participation batch could not be saved. Check that the selected players belong to the match teams."; },
    });

  }

  submitFullTime(): void {
    const match = this.selectedMatch;
    if (!match || match.status !== "IN_PROGRESS" || this.actionPending) return;
    this.actionPending = true; this.error = ""; this.success = "";
    this.api.recordEvent(match.id, {
      type: "FULL_TIME", period: "SECOND_HALF", minute: 90, addedTime: 0,
      description: "Full-time confirmed by the assigned referee",
      refereeId: this.refereeId, decision: "CONFIRMED",
    }).subscribe({
      next: () => { this.actionPending = false; this.success = "Full-time confirmed and the official result was saved."; this.loadMatches(); },
      error: () => { this.actionPending = false; this.error = "Full-time could not be submitted. The result may already exist."; },
    });
  }

  private refreshEvents(): void {
    if (!this.selectedMatchId) return;
    this.api.events(this.selectedMatchId).subscribe({ next: (events) => this.events = events ?? [] });
  }
}
