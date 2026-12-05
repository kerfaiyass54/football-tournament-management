import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { TeamFacility } from "../../models/team.models";
import { TeamDialogComponent } from "../../shared/team-dialog.component";
@Component({
  selector: "app-team-facilities",
  standalone: true,
  imports: [FormsModule, TeamDialogComponent],
  templateUrl: "./team-facilities.component.html",
  styleUrl: "./team-facilities.component.css",
})
export class TeamFacilitiesComponent {
  facilities: TeamFacility[] = [
    {
      id: "b1",
      name: "Northstar Stadium",
      type: "Stadium",
      location: "Club district",
      capacity: 28500,
      surface: "Hybrid grass",
      status: "Available",
    },
    {
      id: "b2",
      name: "Main Training Ground",
      type: "Training field",
      location: "Club campus",
      capacity: 250,
      surface: "Natural grass",
      status: "Available",
    },
    {
      id: "b3",
      name: "Performance Pitch 2",
      type: "Training field",
      location: "Club campus · East",
      capacity: 120,
      surface: "Artificial turf",
      status: "Booked",
    },
    {
      id: "b4",
      name: "Academy Stadium",
      type: "Stadium",
      location: "Youth campus",
      capacity: 5200,
      surface: "Natural grass",
      status: "Maintenance",
    },
    {
      id: "b5",
      name: "Indoor Training Hall",
      type: "Training field",
      location: "Performance centre",
      capacity: 80,
      surface: "Indoor flooring",
      status: "Available",
    },
  ];
  search = "";
  typeFilter = "All types";
  statusFilter = "All statuses";
  dialogOpen = false;
  editing = false;
  draft: Partial<TeamFacility> = {};
  get filtered() {
    const q = this.search.toLowerCase();
    return this.facilities.filter(
      (f) =>
        (f.name.toLowerCase().includes(q) ||
          f.location.toLowerCase().includes(q)) &&
        (this.typeFilter === "All types" || f.type === this.typeFilter) &&
        (this.statusFilter === "All statuses" ||
          f.status === this.statusFilter),
    );
  }
  get totalCapacity() {
    return this.facilities.reduce((s, f) => s + f.capacity, 0);
  }
  count(status: TeamFacility["status"]) {
    return this.facilities.filter((f) => f.status === status).length;
  }
  openCreate() {
    this.editing = false;
    this.draft = {
      type: "Training field",
      capacity: 100,
      surface: "Natural grass",
      status: "Available",
    };
    this.dialogOpen = true;
  }
  edit(f: TeamFacility) {
    this.editing = true;
    this.draft = { ...f };
    this.dialogOpen = true;
  }
  save() {
    if (!this.draft.name?.trim()) return;
    const item = {
      ...this.draft,
      id: this.draft.id ?? "b" + Date.now(),
      capacity: Number(this.draft.capacity ?? 0),
    } as TeamFacility;
    if (this.editing)
      this.facilities = this.facilities.map((f) =>
        f.id === item.id ? item : f,
      );
    else this.facilities = [item, ...this.facilities];
    this.dialogOpen = false;
  }
  remove(id: string) {
    this.facilities = this.facilities.filter((f) => f.id !== id);
  }
}
