import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { AdminLocation, AdminWorkspaceApi } from "../core/admin-workspace.api";

@Component({
  selector: "app-locations-manage",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./locations-manage.html",
  styleUrl: "./locations-manage.css",
})
export class LocationsManage implements OnInit {
  private readonly api = inject(AdminWorkspaceApi);
  locations: AdminLocation[] = [];
  loading = false;
  saving = false;
  error = "";
  search = "";
  editingId = "";
  showForm = false;
  draft = { city: "", street: "", number: 0 };

  ngOnInit(): void { this.load(); }
  load(): void {
    this.loading = true;
    this.api.locations().subscribe({
      next: (items) => { this.locations = items ?? []; this.loading = false; },
      error: () => { this.error = "Locations could not be loaded from the Supporter service."; this.loading = false; },
    });
  }
  get cityCount(): number { return new Set(this.locations.map((location) => location.city)).size; }
  get filtered(): AdminLocation[] {
    const query = this.search.trim().toLowerCase();
    return this.locations.filter((location) => !query || `${location.city} ${location.street}`.toLowerCase().includes(query));
  }
  openCreate(): void { this.editingId = ""; this.draft = { city: "", street: "", number: 0 }; this.showForm = true; }
  edit(location: AdminLocation): void { this.editingId = location.id; this.draft = { city: location.city, street: location.street, number: location.number }; this.showForm = true; }
  save(): void {
    if (this.saving || !this.draft.city.trim() || !this.draft.street.trim() || this.draft.number < 0) return;
    this.saving = true;
    const request = { ...this.draft };
    const operation = this.editingId ? this.api.updateLocation(this.editingId, request) : this.api.createLocation(request);
    operation.subscribe({
      next: () => { this.saving = false; this.showForm = false; this.load(); },
      error: () => { this.saving = false; this.error = "Location could not be saved."; },
    });
  }
  remove(location: AdminLocation): void {
    if (!confirm(`Delete location in ${location.city}?`)) return;
    this.api.deleteLocation(location.id).subscribe({
      next: () => this.load(),
      error: () => this.error = "Location cannot be deleted while it is still assigned to supporters.",
    });
  }
}
