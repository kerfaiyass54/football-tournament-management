import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { forkJoin, of } from "rxjs";
import { catchError, map } from "rxjs/operators";
import { PaginatedTableComponent, TableColumn } from "../../../shared/components/paginated-table/paginated-table.component";
import { AdminRecordEditorComponent, AdminEditorField } from "../shared/admin-record-editor.component";
import { AdminLocation, AdminWorkspaceApi } from "../core/admin-workspace.api";

@Component({
  selector: "app-locations-manage",
  standalone: true,
  imports: [CommonModule, PaginatedTableComponent, AdminRecordEditorComponent],
  templateUrl: "./locations-manage.html",
  styleUrl: "./locations-manage.css",
})
export class LocationsManage implements OnInit {
  readonly columns: TableColumn[] = [
    { key: "city", label: "City" },
    { key: "street", label: "Street" },
    { key: "number", label: "Building number" },
    { key: "supporters", label: "Supporters" },
  ];
  readonly editorFields: AdminEditorField[] = [
    { key: "city", label: "City", type: "text", required: true },
    { key: "street", label: "Street", type: "text", required: true },
    { key: "number", label: "Building number", type: "number", required: true, min: 0 },
  ];
  private readonly api = inject(AdminWorkspaceApi);
  locations: Array<AdminLocation & { supporters: number | string }> = [];
  loading = false;
  saving = false;
  error = "";
  total = 0;
  page = 0;
  totalPages = 1;
  editorOpen = false;
  editingId: string | null = null;
  editorValue: Record<string, unknown> = { city: "", street: "", number: 0 };

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.error = "";
    this.api.locationsPage(this.page, 20).subscribe({
      next: (response) => {
        const records = response.content ?? [];
        this.total = response.totalElements ?? records.length;
        this.totalPages = response.totalPages ?? 1;
        if (!records.length) {
          this.locations = [];
          this.loading = false;
          return;
        }
        forkJoin(records.map((location) =>
          this.api.locationSupporterCount(location.id).pipe(
            map((supporters) => ({ ...location, supporters })),
            catchError(() => of({ ...location, supporters: "—" })),
          ),
        )).subscribe({
          next: (items) => { this.locations = items; this.loading = false; },
          error: () => { this.locations = records.map((location) => ({ ...location, supporters: "—" })); this.loading = false; },
        });
      },
      error: () => { this.error = "Locations could not be loaded from the Supporter service."; this.loading = false; },
    });
  }

  openCreate(): void {
    this.editingId = null;
    this.editorValue = { city: "", street: "", number: 0 };
    this.editorOpen = true;
  }
  edit(location: AdminLocation): void {
    this.editingId = location.id;
    this.editorValue = { city: location.city, street: location.street, number: location.number };
    this.editorOpen = true;
  }
  saveRecord(value: Record<string, unknown>): void {
    if (this.saving) return;
    this.saving = true;
    const request = { city: String(value["city"] ?? "").trim(), street: String(value["street"] ?? "").trim(), number: Number(value["number"]) };
    const operation = this.editingId
      ? this.api.updateLocation(this.editingId, request)
      : this.api.createLocation(request);
    operation.subscribe({
      next: () => { this.saving = false; this.editorOpen = false; this.load(); },
      error: () => { this.saving = false; this.error = "Location could not be saved."; },
    });
  }
  remove(location: AdminLocation): void {
    if (!confirm("Delete location in " + location.city + "?")) return;
    this.api.deleteLocation(location.id).subscribe({
      next: () => this.load(),
      error: () => { this.error = "Location cannot be deleted while supporters are assigned."; },
    });
  }
  goToPage(nextPage: number): void { this.page = nextPage; this.load(); }
}