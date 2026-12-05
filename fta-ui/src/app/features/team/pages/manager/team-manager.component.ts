import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { TeamManager } from "../../models/team.models";
import { TeamDialogComponent } from "../../shared/team-dialog.component";

@Component({
  selector: "app-team-manager",
  standalone: true,
  imports: [FormsModule, TeamDialogComponent],
  templateUrl: "./team-manager.component.html",
  styleUrl: "./team-manager.component.css",
})
export class TeamManagerComponent {
  manager: TeamManager = {
    id: "m1",
    name: "Marcus Reed",
    nationality: "England",
    since: "2025-06-18",
    formation: "4-3-3",
    contractUntil: "2027-06-30",
  };
  draft: TeamManager = { ...this.manager };
  dialogOpen = false;
  initials(name: string) {
    return name
      .split(" ")
      .map((x) => x[0])
      .join("")
      .toUpperCase();
  }
  openEditor() {
    this.draft = { ...this.manager };
    this.dialogOpen = true;
  }
  save() {
    this.manager = { ...this.draft };
    this.dialogOpen = false;
  }
}
