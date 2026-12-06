import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { forkJoin, of } from "rxjs";
import { catchError } from "rxjs/operators";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { ManagerTeamWorkspace, ManagerWorkspaceApi } from "../../core/manager-workspace.api";

interface ManagerNewsItem {
  id: string;
  kind: "TRANSFER" | "INJURY";
  title: string;
  description: string;
  date: string;
  status: string;
  icon: string;
}

@Component({
  selector: "app-manager-news",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./manager-news.component.html",
  styleUrl: "./manager-news.component.css",
})
export class ManagerNewsComponent implements OnInit {
  private readonly api = inject(ManagerWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);

  teams: ManagerTeamWorkspace[] = [];
  selectedTeamId = "";
  news: ManagerNewsItem[] = [];
  loading = false;
  error = "";
  transferCount = 0;
  injuryCount = 0;

  ngOnInit(): void {
    const managerId = this.actorIdentity.resolve("manager", this.route.snapshot.queryParamMap.get("managerId"));
    if (!managerId) {
      this.error = "No manager identity is configured. Set managerId in the actor configuration or pass it in the URL.";
      return;
    }
    this.loading = true;
    this.api.teamsForManager(managerId).subscribe({
      next: (teams) => {
        this.teams = teams ?? [];
        this.selectedTeamId = this.teams[0]?.teamId ?? "";
        this.loading = false;
        this.loadNews();
      },
      error: () => {
        this.loading = false;
        this.error = "Your assigned teams could not be loaded.";
      },
    });
  }

  selectTeam(teamId: string): void {
    this.selectedTeamId = teamId;
    this.loadNews();
  }

  private rows(value: any): any[] {
    if (Array.isArray(value)) return value;
    if (Array.isArray(value?.content)) return value.content;
    return [];
  }

  loadNews(): void {
    if (!this.selectedTeamId) {
      this.news = [];
      this.transferCount = 0;
      this.injuryCount = 0;
      return;
    }
    this.loading = true;
    this.error = "";
    forkJoin({
      transfers: this.api.transfersForTeam(this.selectedTeamId).pipe(catchError(() => of({ content: [] }))),
      injuries: this.api.currentInjuries(this.selectedTeamId).pipe(catchError(() => of([]))),
    }).subscribe({
      next: ({ transfers, injuries }) => {
        const transferRows = this.rows(transfers);
        const injuryRows = this.rows(injuries);
        this.transferCount = transferRows.length;
        this.injuryCount = injuryRows.length;
        const playerIds = [...new Set([
          ...transferRows.map((item) => String(item.playerId ?? "")),
          ...injuryRows.map((item) => String(item.playerId ?? "")),
        ].filter(Boolean))];

        const playerRequests = playerIds.length
          ? forkJoin(playerIds.map((id) => this.api.playerDetails(id).pipe(catchError(() => of({ id, name: "Squad member" })))))
          : of([]);

        playerRequests.subscribe((players: any[]) => {
          const names = new Map<string, string>();
          players.forEach((player, index) => names.set(playerIds[index], player?.name || "Squad member"));
          const transferNews: ManagerNewsItem[] = transferRows.map((item) => ({
            id: `transfer-${item.id}`,
            kind: "TRANSFER",
            title: "Transfer activity",
            description: `${names.get(String(item.playerId)) || "Squad member"} · ${item.transferFee ?? "Fee undisclosed"} ${item.currency ?? ""}`.trim(),
            date: String(item.transferDate ?? ""),
            status: String(item.status ?? "UPDATED"),
            icon: "bi-arrow-left-right",
          }));
          const injuryNews: ManagerNewsItem[] = injuryRows.map((item) => ({
            id: `injury-${item.id}`,
            kind: "INJURY",
            title: "Injury update",
            description: `${names.get(String(item.playerId)) || "Squad member"} · ${item.type || "Injury"} · ${item.duration ?? "—"} days`,
            date: String(item.dateOfInjury ?? ""),
            status: String(item.status ?? "CURRENT"),
            icon: "bi-heart-pulse",
          }));
          this.news = [...transferNews, ...injuryNews].sort((a, b) => b.date.localeCompare(a.date));
          this.loading = false;
        });
      },
      error: () => {
        this.loading = false;
        this.error = "The team activity feed could not be loaded.";
      },
    });
  }

  get recentTransfers(): number { return this.transferCount; }
  get currentInjuries(): number { return this.injuryCount; }

  labelStatus(value: string): string {
    return value.toLowerCase().split("_").map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(" ");
  }
}
