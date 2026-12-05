import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { TeamTournament } from "../../models/team.models";
import { TeamDialogComponent } from "../../shared/team-dialog.component";
@Component({
  selector: "app-team-tournaments",
  standalone: true,
  imports: [FormsModule, TeamDialogComponent],
  templateUrl: "./team-tournaments.component.html",
  styleUrl: "./team-tournaments.component.css",
})
export class TeamTournamentsComponent {
  tournaments: TeamTournament[] = [
    {
      id: "c1",
      name: "National Premier League",
      season: "2026/27",
      stage: "League",
      position: "3rd",
      played: 15,
      points: 31,
    },
    {
      id: "c2",
      name: "National Cup",
      season: "2026/27",
      stage: "Quarter-final",
      position: "Top 8",
      played: 3,
      points: 0,
    },
    {
      id: "c3",
      name: "Continental Champions Cup",
      season: "2026/27",
      stage: "Group stage",
      position: "2nd",
      played: 5,
      points: 10,
    },
    {
      id: "c4",
      name: "Regional Super Cup",
      season: "2026/27",
      stage: "Final",
      position: "Finalist",
      played: 1,
      points: 0,
    },
  ];
  search = "";
  stageFilter = "All stages";
  dialogOpen = false;
  editing = false;
  draft: Partial<TeamTournament> = {};
  get filtered() {
    const q = this.search.toLowerCase();
    return this.tournaments.filter(
      (t) =>
        (t.name.toLowerCase().includes(q) || t.season.includes(q)) &&
        (this.stageFilter === "All stages" || t.stage === this.stageFilter),
    );
  }
  openCreate() {
    this.editing = false;
    this.draft = {
      season: "2026/27",
      stage: "League",
      position: "—",
      played: 0,
      points: 0,
    };
    this.dialogOpen = true;
  }
  edit(t: TeamTournament) {
    this.editing = true;
    this.draft = { ...t };
    this.dialogOpen = true;
  }
  save() {
    if (!this.draft.name?.trim()) return;
    const item = {
      ...this.draft,
      id: this.draft.id ?? "c" + Date.now(),
      played: Number(this.draft.played ?? 0),
      points: Number(this.draft.points ?? 0),
    } as TeamTournament;
    if (this.editing)
      this.tournaments = this.tournaments.map((t) =>
        t.id === item.id ? item : t,
      );
    else this.tournaments = [item, ...this.tournaments];
    this.dialogOpen = false;
  }
  remove(id: string) {
    this.tournaments = this.tournaments.filter((t) => t.id !== id);
  }
}
