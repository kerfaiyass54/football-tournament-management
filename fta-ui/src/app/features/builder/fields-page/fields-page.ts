import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../shared/services/actor-identity.service";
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
  private readonly actorIdentity = inject(ActorIdentityService);
  builderId = 0;
  fields: FieldRecord[] = [];
  linkedIds = new Set<string>();
  loading = false;
  error = "";
  success = "";
  search = "";
  pendingId = "";
  newCity = "";
  creating = false;\n  deletePendingId = "";

  ngOnInit(): void {
    this.builderId = Number(this.actorIdentity.resolve("builder", this.route.snapshot.queryParamMap.get("builderId")));
    if (!Number.isInteger(this.builderId) || this.builderId <= 0) {
      this.error = "Open field management from your builder workspace to manage your assigned training facilities.";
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


  createField(): void {
    const city = this.newCity.trim();
    if (!city || this.creating) return;
    this.creating = true; this.error = ""; this.success = "";
    this.api.createField({ city }).subscribe({
      next: (created: any) => {
        if (!created?.id) { this.creating = false; this.error = "Train service did not return the new field details."; return; }
        this.api.linkField(this.builderId, String(created.id)).subscribe({
          next: (ids) => { this.linkedIds = new Set(ids ?? []); this.creating = false; this.newCity = ""; this.success = `Training field in ${city} created and linked.`; this.load(); },
          error: () => { this.creating = false; this.newCity = ""; this.error = "Field was created but could not be linked to this builder profile."; this.load(); },
        });
      },
      error: () => { this.creating = false; this.error = "Training field could not be created by the Train service."; },
    });
  }

  requestDelete(field: FieldRecord): void { this.deletePendingId = field.id; }\n  cancelDelete(): void { this.deletePendingId = ""; }\n  deleteField(field: FieldRecord): void {\n    if (this.pendingId) return;\n    this.pendingId = field.id; this.error = ""; this.success = "";\n    const remove = () => this.api.deleteField(field.id).subscribe({\n      next: () => { this.pendingId = ""; this.deletePendingId = ""; this.success = `Training field in ${field.city} deleted.`; this.load(); },\n      error: () => { this.pendingId = ""; this.deletePendingId = ""; this.error = "Field could not be deleted. It may still be referenced by training records."; }\n    });\n    if (this.isLinked(field)) this.api.unlinkField(this.builderId, field.id).subscribe({\n      next: ids => { this.linkedIds = new Set(ids ?? []); remove(); },\n      error: () => { this.pendingId = ""; this.error = "Field could not be unlinked before deletion."; }\n    }); else remove();\n  }\n\n  private loadFieldsOnly(): void {
    this.api.fields().subscribe({ next: (fields) => this.fields = (fields as FieldRecord[]) ?? [] });
  }
}
