import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ManagerDialogComponent } from "../../shared/manager-dialog.component";
import { SquadPlayer } from "../../shared/manager.models";
@Component({
  selector: "app-manager-squad",
  standalone: true,
  imports: [FormsModule, ManagerDialogComponent],
  templateUrl: "./manager-squad.component.html",
  styleUrl: "./manager-squad.component.css",
})
export class ManagerSquadComponent {
  players: SquadPlayer[] = [
    {
      id: "P1",
      name: "Lukas Weber",
      number: 1,
      position: "Goalkeeper",
      age: 29,
      nationality: "Germany",
      fitness: 96,
    },
    {
      id: "P2",
      name: "Jonas Fischer",
      number: 2,
      position: "Defender",
      age: 25,
      nationality: "Germany",
      fitness: 92,
    },
    {
      id: "P3",
      name: "Emil Schneider",
      number: 4,
      position: "Defender",
      age: 27,
      nationality: "Germany",
      fitness: 89,
    },
    {
      id: "P4",
      name: "Noah Bauer",
      number: 5,
      position: "Defender",
      age: 24,
      nationality: "Austria",
      fitness: 82,
    },
    {
      id: "P5",
      name: "Felix Hoffmann",
      number: 3,
      position: "Defender",
      age: 26,
      nationality: "Germany",
      fitness: 94,
    },
    {
      id: "P6",
      name: "David Klein",
      number: 6,
      position: "Midfielder",
      age: 28,
      nationality: "Germany",
      fitness: 88,
    },
    {
      id: "P7",
      name: "Milan Novak",
      number: 8,
      position: "Midfielder",
      age: 23,
      nationality: "Croatia",
      fitness: 91,
    },
    {
      id: "P8",
      name: "Alexander Braun",
      number: 10,
      position: "Midfielder",
      age: 27,
      nationality: "Germany",
      fitness: 86,
    },
    {
      id: "P9",
      name: "Leo Wagner",
      number: 11,
      position: "Forward",
      age: 22,
      nationality: "Germany",
      fitness: 97,
    },
    {
      id: "P10",
      name: "Timo Schuster",
      number: 9,
      position: "Forward",
      age: 25,
      nationality: "Germany",
      fitness: 84,
    },
    {
      id: "P11",
      name: "Karim Haddad",
      number: 7,
      position: "Forward",
      age: 24,
      nationality: "Tunisia",
      fitness: 90,
    },
    {
      id: "P12",
      name: "Ben Roth",
      number: 13,
      position: "Goalkeeper",
      age: 21,
      nationality: "Germany",
      fitness: 93,
    },
    {
      id: "P13",
      name: "Omar Yilmaz",
      number: 15,
      position: "Defender",
      age: 22,
      nationality: "Turkey",
      fitness: 72,
    },
  ];
  lineup: { slot: string; playerId: string }[] = [];
  formation = "4-3-3";
  selectedPosition = "";
  search = "";
  positionFilter = "All positions";
  dialogOpen = false;
  draft = this.empty();
  get slots() {
    return this.pitchRows.flat();
  }
  get pitchRows() {
    const layouts: Record<string, string[][]> = {
      "4-3-3": [
        ["ST"],
        ["LW", "CAM", "RW"],
        ["CM", "CDM", "CM2"],
        ["LB", "CB", "CB2", "RB"],
        ["GK"],
      ],
      "4-2-3-1": [
        ["ST"],
        ["LW", "CAM", "RW"],
        ["CDM", "CDM2"],
        ["LB", "CB", "CB2", "RB"],
        ["GK"],
      ],
      "3-5-2": [
        ["ST", "ST2"],
        ["LWB", "CM", "CAM", "CM2", "RWB"],
        ["CB", "CB2", "CB3"],
        ["GK"],
      ],
      "4-4-2": [
        ["ST", "ST2"],
        ["LM", "CM", "CM2", "RM"],
        ["LB", "CB", "CB2", "RB"],
        ["GK"],
      ],
    };
    return layouts[this.formation] || layouts["4-3-3"];
  }
  positionLabel(slot: string) {
    return slot
      .replace(/[0-9]/g, "")
      .replace("CDM2", "CDM")
      .replace("CM2", "CM")
      .replace("CB2", "CB")
      .replace("CB3", "CB")
      .replace("ST2", "ST");
  }
  get filtered() {
    return this.players.filter(
      (p) =>
        (p.name + " " + p.position)
          .toLowerCase()
          .includes(this.search.toLowerCase()) &&
        (this.positionFilter === "All positions" ||
          p.position === this.positionFilter),
    );
  }
  get available() {
    return this.players.filter((p) => p.fitness >= 75).length;
  }
  get averageFitness() {
    return Math.round(
      this.players.reduce((n, p) => n + p.fitness, 0) / this.players.length,
    );
  }
  playerAt(slot: string) {
    const entry = this.lineup.find((x) => x.slot === slot);
    return entry
      ? this.players.find((p) => p.id === entry.playerId)?.name.split(" ")[0] ||
          "—"
      : "—";
  }
  isSelected(slot: string) {
    return this.lineup.some((x) => x.slot === slot);
  }
  assign(slot: string) {
    this.selectedPosition = slot;
  }
  selectPlayer(p: SquadPlayer) {
    if (!this.selectedPosition) return;
    this.lineup = [
      ...this.lineup.filter(
        (x) => x.slot !== this.selectedPosition && x.playerId !== p.id,
      ),
      { slot: this.selectedPosition, playerId: p.id },
    ];
    this.selectedPosition = "";
  }
  resetLineup() {
    this.lineup = [];
    this.selectedPosition = "";
  }
  empty(): SquadPlayer {
    return {
      id: "",
      name: "",
      number: 12,
      position: "Midfielder",
      age: 22,
      nationality: "Germany",
      fitness: 90,
    };
  }
  openPlayer() {
    this.draft = this.empty();
    this.dialogOpen = true;
  }
  savePlayer() {
    if (!this.draft.name.trim()) return;
    this.players = [...this.players, { ...this.draft, id: "P" + Date.now() }];
    this.dialogOpen = false;
  }
}
