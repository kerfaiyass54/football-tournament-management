import { Component, OnInit, inject } from "@angular/core";
import { forkJoin } from "rxjs";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { OrganizerDialogComponent } from "../../shared/organizer-dialog.component";
import { OrganizerTournament, CompetitionStatus } from "../../models/organizer.models";
import { OrganizerWorkspaceApi } from "../../core/organizer-workspace.api";
import { AiWorkspaceApi, TournamentStatisticsResponse } from "../../../../shared/services/ai-workspace.api";

@Component({
  selector: "app-organizer-tournaments",
  standalone: true,
  imports: [FormsModule, OrganizerDialogComponent],
  templateUrl: "./organizer-tournaments.component.html",
  styleUrl: "./organizer-tournaments.component.css",
})
export class OrganizerTournamentsComponent implements OnInit {
  readonly Math = Math;
  private readonly api = inject(OrganizerWorkspaceApi);
  private readonly aiApi = inject(AiWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  organizerId = "";
  items: OrganizerTournament[] = [];
  loading = false;
  saving = false;
  error = "";
  search = "";
  statusFilter = "All";
  seasonFilter = "All";
  page = 1;
  pageSize = 5;
  drawnTournamentIds = new Set<string>();
  drawTournament: OrganizerTournament | null = null;
  stadiums: { id: string; name: string; city: string }[] = [];
  selectedStadiumIds: string[] = [];
  groupsCount = 4;
  knockoutQualifiers = 0;
  drawing = false;
  drawError = "";
  drawSuccess = "";
  dialogOpen = false;
  editing = false;
  draft: OrganizerTournament = this.empty();
  statisticsFor: string | null = null;
  tournamentStatistics: TournamentStatisticsResponse | null = null;
  statisticsLoading = false;
  statisticsError = "";
  formStep = 1;
  selectedTournamentDetails: any = null;
  selectedTournamentFixtures: any[] = [];
  detailLoading = false;
  detailError = "";

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      this.organizerId = params.get("organizerId") ?? "";
      if (!this.organizerId) {
        this.error = "Open this workspace from your organizer profile to manage your tournaments.";
        return;
      }
      this.load();
    });
  }

  private load(): void {
    this.loading = true;
    this.error = "";
    this.api.tournaments().subscribe({
      next: (rows) => {
        const ownedRows = (rows as any[] ?? []).filter((row) => String(row.organizerId) === this.organizerId);
        this.drawnTournamentIds = new Set(ownedRows.filter((row) => Array.isArray(row.groupIds) && row.groupIds.length > 0).map((row) => String(row.id)));
        this.items = ownedRows.map((row) => this.mapTournament(row));
        this.loading = false;
        this.page = 1;
      },
      error: () => { this.loading = false; this.error = "Tournament records could not be loaded from the Tournament service."; },
    });
  }

  private mapTournament(row: any): OrganizerTournament {
    const formatLabels: Record<string, string> = {
      ROUND_ROBIN: "Round robin",
      GROUPS_AND_KNOCKOUT: "Group stage + knockout",
      SINGLE_ELIMINATION: "Knockout",
    };
    const statusLabels: Record<string, CompetitionStatus> = {
      DRAFT: "Upcoming", REGISTRATION: "Upcoming",
      IN_PROGRESS: "Ongoing", COMPLETED: "Completed", CANCELLED: "Cancelled",
    };
    const start = String(row.dateStart ?? "");
    const end = String(row.dateEnd ?? "");
    return {
      id: String(row.id),
      name: row.name ?? "",
      season: start && end ? `${start.slice(0, 4)}/${end.slice(0, 4)}` : "—",
      format: formatLabels[row.format] ?? row.format ?? "—",
      startDate: start,
      endDate: end,
      teams: Array.isArray(row.teamIds) ? row.teamIds.length : 0,
      status: statusLabels[row.status] ?? "Upcoming",
    };
  }

  get filtered() {
    return this.items.filter((t) =>
      (t.name.toLowerCase().includes(this.search.toLowerCase()) || t.id.toLowerCase().includes(this.search.toLowerCase())) &&
      (this.statusFilter === "All" || t.status === this.statusFilter) &&
      (this.seasonFilter === "All" || t.season === this.seasonFilter));
  }
  get pageItems() { return this.filtered.slice((this.page - 1) * this.pageSize, this.page * this.pageSize); }
  get totalPages() { return Math.max(1, Math.ceil(this.filtered.length / this.pageSize)); }
  get seasons() { return [...new Set(this.items.map((t) => t.season))]; }
  get totalTeams() { return this.items.reduce((n, t) => n + t.teams, 0); }
  count(s: CompetitionStatus) { return this.items.filter((t) => t.status === s).length; }

  empty(): OrganizerTournament {
    return { id: "", name: "", season: "2026/27", format: "Round robin", startDate: "2027-01-01", endDate: "2027-05-31", teams: 16, status: "Upcoming" };
  }
  create() { this.editing = false; this.formStep = 1; this.draft = this.empty(); this.dialogOpen = true; }
  edit(t: OrganizerTournament) { this.editing = true; this.formStep = 1; this.draft = { ...t }; this.dialogOpen = true; }

  nextFormStep(): void {
    if (this.formStep === 1 && !this.draft.name.trim()) return;
    if (this.formStep === 2 && (!Number.isInteger(this.draft.teams) || this.draft.teams < 2 || this.draft.teams > 128)) return;
    if (this.formStep === 3 && (!this.draft.startDate || !this.draft.endDate || this.draft.endDate < this.draft.startDate)) return;
    this.formStep = Math.min(3, this.formStep + 1);
  }

  previousFormStep(): void { this.formStep = Math.max(1, this.formStep - 1); }

  viewTournament(tournament: OrganizerTournament): void {
    this.detailLoading = true;
    this.detailError = "";
    this.selectedTournamentDetails = null;
    this.selectedTournamentFixtures = [];
    forkJoin({ details: this.api.tournament(tournament.id), fixtures: this.api.fixtures(tournament.id) }).subscribe({
      next: ({ details, fixtures }) => { this.selectedTournamentDetails = details; this.selectedTournamentFixtures = fixtures as any[]; this.detailLoading = false; },
      error: () => { this.detailLoading = false; this.detailError = "Tournament details or fixtures could not be loaded from their services."; },
    });
  }

  closeTournamentDetails(): void { this.selectedTournamentDetails = null; this.selectedTournamentFixtures = []; this.detailError = ""; }

  save(): void {
    if (!this.organizerId || !this.draft.name.trim() || this.saving) return;
    const formats: Record<string, string> = {
      "Round robin": "ROUND_ROBIN",
      League: "ROUND_ROBIN",
      "Group stage + knockout": "GROUPS_AND_KNOCKOUT",
      Knockout: "SINGLE_ELIMINATION",
    };
    const request = {
      name: this.draft.name.trim(),
      type: "FOOTBALL",
      format: formats[this.draft.format] ?? "ROUND_ROBIN",
      nbrTeams: this.draft.teams,
      dateStart: this.draft.startDate,
      dateEnd: this.draft.endDate,
      regulations: "Standard competition regulations",
      organizerId: Number(this.organizerId),
    };
    this.saving = true;
    const operation = this.editing
      ? this.api.updateTournament(this.draft.id, request)
      : this.api.createTournament(request);
    operation.subscribe({
      next: () => { this.saving = false; this.dialogOpen = false; this.load(); },
      error: () => { this.saving = false; this.error = "Tournament could not be saved. Check the dates, format and organizer assignment."; },
    });
  }

  remove(id: string): void {
    this.api.cancelTournament(id).subscribe({
      next: () => this.load(),
      error: () => this.error = "Tournament cancellation was rejected by the Tournament service.",
    });
  }

  loadStatistics(tournament: OrganizerTournament): void {
    this.statisticsFor = tournament.id;
    this.tournamentStatistics = null;
    this.statisticsError = "";
    this.statisticsLoading = true;
    this.aiApi.tournamentStatistics(tournament.id).subscribe({
      next: (result) => { this.tournamentStatistics = result; this.statisticsLoading = false; },
      error: () => { this.statisticsError = "Tournament insights could not be loaded. Check the Python Tournament Statistics service and its upstream APIs."; this.statisticsLoading = false; },
    });
  }

  closeStatistics(): void {
    this.statisticsFor = null;
    this.tournamentStatistics = null;
    this.statisticsError = "";
  }

  openDraw(tournament: OrganizerTournament): void {
    if (this.drawnTournamentIds.has(tournament.id)) { this.drawError = "A draw already exists for this tournament."; return; }
    this.drawTournament = tournament;
    this.groupsCount = Math.min(4, Math.max(1, Math.floor(tournament.teams / 2)));
    this.knockoutQualifiers = 0;
    this.drawError = ""; this.drawSuccess = ""; this.selectedStadiumIds = [];
    this.api.stadiums().subscribe({
      next: (response: any) => {
        const rows = Array.isArray(response) ? response : response?.content ?? [];
        this.stadiums = rows.map((row: any) => ({ id: String(row.id), name: row.name ?? "Stadium", city: row.city ?? "" }));
      },
      error: () => this.drawError = "Registered stadiums could not be loaded.",
    });
  }

  toggleStadium(id: string, checked: boolean): void {
    this.selectedStadiumIds = checked
      ? [...new Set([...this.selectedStadiumIds, id])]
      : this.selectedStadiumIds.filter((value) => value !== id);
  }

  generateDraw(): void {
    if (!this.drawTournament || this.drawing || this.selectedStadiumIds.length === 0) {
      this.drawError = "Choose at least one stadium before generating the draw."; return;
    }
    this.drawing = true; this.drawError = ""; this.drawSuccess = "";
    this.api.generateDraw(this.drawTournament.id, {
      groups: this.groupsCount,
      knockoutQualifiers: this.knockoutQualifiers,
      stadiumIds: this.selectedStadiumIds,
    }).subscribe({
      next: (result: any) => {
        this.drawing = false;
        this.drawnTournamentIds = new Set([...this.drawnTournamentIds, this.drawTournament!.id]);
        this.drawSuccess = `Draw generated successfully: ${result?.fixtureCount ?? result?.createdMatches?.length ?? 0} fixtures created.`;
        this.drawTournament = null;
        this.load();
      },
      error: (error) => {
        this.drawing = false;
        this.drawError = error?.error?.message ?? "Draw generation failed. Verify registered teams, referees and stadiums.";
      },
    });
  }

  reset() { this.search = ""; this.statusFilter = "All"; this.seasonFilter = "All"; this.page = 1; }
}
