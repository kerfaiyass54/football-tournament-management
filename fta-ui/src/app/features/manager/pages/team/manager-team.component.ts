import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ManagerDialogComponent } from "../../shared/manager-dialog.component";
@Component({
  selector: "app-manager-team",
  standalone: true,
  imports: [FormsModule, ManagerDialogComponent],
  templateUrl: "./manager-team.component.html",
  styleUrl: "./manager-team.component.css",
})
export class ManagerTeamComponent {
  team = {
    name: "Stuttgart United",
    shortName: "STU",
    city: "Stuttgart",
    country: "Germany",
    founded: 1924,
    stadium: "Neckar Arena",
    squadSize: 26,
    position: 3,
    status: "Active",
  };
  draft = { ...this.team };
  dialogOpen = false;
  goals = [
    { name: "League top 3 finish", progress: 72 },
    { name: "Cup semi-final", progress: 58 },
    { name: "Develop academy players", progress: 84 },
  ];
  open() {
    this.draft = { ...this.team };
    this.dialogOpen = true;
  }
  save() {
    if (!this.draft.name.trim()) return;
    this.team = { ...this.draft };
    this.dialogOpen = false;
  }
}
