import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Component, OnInit, inject } from "@angular/core";
import { SupporterTournamentRecord, SupporterWorkspaceApi } from "../../core/supporter-workspace.api";

@Component({
  selector: "app-supporter-tournaments-live",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./supporter-tournaments-live.component.html",
  styleUrl: "./supporter-tournaments-live.component.css",
})
export class SupporterTournamentsLiveComponent implements OnInit {
  private readonly api = inject(SupporterWorkspaceApi);
  items: SupporterTournamentRecord[] = [];
  loading = false;
  error = "";
  filter = "ALL";
  ngOnInit(): void { this.load(); }
  load(): void {
    this.loading = true; this.error = "";
    this.api.tournamentDetails().subscribe({
      next: (items) => { this.items = items ?? []; this.loading = false; },
      error: () => { this.loading = false; this.error = "Tournament information could not be loaded."; },
    });
  }
  get filtered(): SupporterTournamentRecord[] {
    return this.items.filter((item) => this.filter === "ALL" || item.status === this.filter);
  }
  label(status: string): string {
    return ({ IN_PROGRESS: "Live", REGISTRATION: "Registration", DRAFT: "Upcoming", COMPLETED: "Completed", CANCELLED: "Cancelled" } as Record<string, string>)[status] ?? status;
  }
}
