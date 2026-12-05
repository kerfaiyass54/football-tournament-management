import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { OrganizerDialogComponent } from "../../shared/organizer-dialog.component";
import { OrganizerTournament, CompetitionStatus } from "../../models/organizer.models";
import { OrganizerWorkspaceApi } from "../../core/organizer-workspace.api";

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
  dialogOpen = false;
  editing = false;
  draft: OrganizerTournament = this.empty();

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      this.organizerId = params.get("organizerId") ?? "";
      if (!this.organizerId) {
        this.error = "Open this workspace with an organizerId query parameter.";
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
        this.items = (rows as any[] ?? [])
          .filter((row) => String(row.organizerId) === this.organizerId)
          .map((row) => this.mapTournament(row));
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
  create() { this.editing = false; this.draft = this.empty(); this.dialogOpen = true; }
  edit(t: OrganizerTournament) { this.editing = true; this.draft = { ...t }; this.dialogOpen = true; }

  save(): void {
    if (!this.organizerId || !this.draft.name.trim() || this.saving) return;
    const formats: Record<string, string> = {
      "Round robin": "ROUND_ROBIN",
      League: "ROUND_ROBIN",
      "Group stage + knockout": "GROUPS_AND_KNOCKOUT",
      Knockout: "SINGLE_ELIMINATION",
    };
    const [startYear, endYear] = this.draft.season.split("/");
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
  reset() { this.search = ""; this.statusFilter = "All"; this.seasonFilter = "All"; this.page = 1; }
}
