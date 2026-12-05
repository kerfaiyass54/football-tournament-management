import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { SupporterMatchRecord, SupporterWorkspaceApi } from "../../core/supporter-workspace.api";

@Component({
  selector: "app-supporter-matches-live",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./supporter-matches-live.component.html",
  styleUrl: "./supporter-matches-live.component.css",
})
export class SupporterMatchesLiveComponent implements OnInit {
  private readonly api = inject(SupporterWorkspaceApi);
  matches: SupporterMatchRecord[] = [];
  loading = false;
  error = "";
  ngOnInit(): void { this.load(); }
  load(): void {
    this.loading = true; this.error = "";
    this.api.matchDetails().subscribe({
      next: (items) => { this.matches = [...(items ?? [])].sort((a,b) => (a.date+a.time).localeCompare(b.date+b.time)); this.loading = false; },
      error: () => { this.loading = false; this.error = "Match schedules could not be loaded."; },
    });
  }
  get upcoming(): SupporterMatchRecord[] {
    const today = new Date().toISOString().slice(0,10);
    return this.matches.filter((match) => match.date >= today && match.status !== "COMPLETED" && match.status !== "CANCELLED");
  }
}
