import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { BuilderWorkspaceApi } from "../core/builder-workspace.api";

interface FieldRecord { id: string; city: string; builderId?: number | string | null; }

@Component({
  selector: "app-builder-fields-page",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./fields-page.html",
  styleUrl: "./fields-page.css",
})
export class FieldsPage implements OnInit {
  private readonly api = inject(BuilderWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  builderId = 0;
  fields: FieldRecord[] = [];
  linkedIds = new Set<string>();
  loading = false;
  error = "";
  success = "";
  search = "";
  pendingId = "";

  ngOnInit(): void {
    this.builderId = Number(this.route.snapshot.queryParamMap.get("builderId"));
    if (!Number.isInteger(this.builderId) || this.builderId <= 0) {
      this.error = "Open field management with a valid builderId query parameter.";
      return;
    }
    this.load();
  }

  load(): void {
    this.loading = true; this.error = "";
    this.api.fields().subscribe({
      next: (fields) => {
        this.fields = (fields as FieldRecord[]) ?? [];
        this.api.linkedFields(this.builderId).subscribe({
          next: (ids) => { this.linkedIds = new Set(ids ?? []); this.loading = false; },
          error: () => { this.loading = false; this.error = "Builder field links could not be loaded."; },
        });
      },
      error: () => { this.loading = false; this.error = "Field directory could not be loaded from the Train service."; },
    });
  }

  get filtered(): FieldRecord[] {
    const query = this.search.trim().toLowerCase();
    return this.fields.filter((field) => !query || field.city.toLowerCase().includes(query));
  }
  isLinked(field: FieldRecord): boolean { return this.linkedIds.has(field.id); }

  toggle(field: FieldRecord): void {
    if (this.pendingId) return;
    this.pendingId = field.id; this.error = ""; this.success = "";
    const operation = this.isLinked(field)
      ? this.api.unlinkField(this.builderId, field.id)
      : this.api.linkField(this.builderId, field.id);
    operation.subscribe({
      next: (ids) => {
        this.linkedIds = new Set(ids ?? []);
        this.pendingId = "";
        this.success = this.isLinked(field) ? "Field linked to your builder profile." : "Field unlinked from your builder profile.";
        this.loadFieldsOnly();
      },
      error: () => { this.pendingId = ""; this.error = "Field assignment could not be changed. It may belong to another builder."; },
    });
  }

  private loadFieldsOnly(): void {
    this.api.fields().subscribe({ next: (fields) => this.fields = (fields as FieldRecord[]) ?? [] });
  }
}
