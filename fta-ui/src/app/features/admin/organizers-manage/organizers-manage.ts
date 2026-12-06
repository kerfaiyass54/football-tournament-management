import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { PaginatedTableComponent, TableColumn } from "../../../shared/components/paginated-table/paginated-table.component";
import { AdminRecordEditorComponent, AdminEditorField } from "../shared/admin-record-editor.component";
import { AdminWorkspaceApi } from "../core/admin-workspace.api";

@Component({
  selector: "app-organizers-manage",
  standalone: true,
  imports: [CommonModule, PaginatedTableComponent, AdminRecordEditorComponent],
  templateUrl: "./organizers-manage.html",
  styleUrl: "./organizers-manage.css",
})
export class OrganizersManage implements OnInit {
  readonly columns: TableColumn[] = [{ key: "name", label: "Organizer" }, { key: "organization", label: "Details" }];
  readonly editorFields: AdminEditorField[] = [
    { key: "name", label: "Name", type: "text", required: true }
  ];
  private readonly api = inject(AdminWorkspaceApi);
  organizers: any[] = [];
  loading = false;
  saving = false;
  error = "";
  total = 0;
  page = 0;
  totalPages = 1;
  editorOpen = false;
  editingId: string | number | null = null;
  editorValue: Record<string, unknown> = {name:""};

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.error = "";
    this.api.organizers(this.page, 20).subscribe({
      next: (r) => {
        this.organizers=(r.content??[]).map((o:any)=>({id:o.id,name:o.name,organization:"—"}));
        this.total = r.totalElements ?? this.organizers.length;
        this.totalPages = r.totalPages ?? 1;
        this.loading = false;
      },
      error: () => { this.error = "Organizers service is unavailable. Check its configured service URL."; this.loading = false; },
    });
  }

  goToPage(nextPage: number): void { this.page = nextPage; this.load(); }
  openCreate(): void {
    this.editingId = null;
    this.editorValue = {name:""};
    this.editorOpen = true;
  }
  edit(row: any): void {
    const id = Number(row.id);
    this.loading = true;
    this.api.getOrganizer(id).subscribe({
      next: (record: any) => {
        this.editingId = id;
        this.editorValue = { ...{name:""}, ...record };
        this.editorOpen = true;
        this.loading = false;
      },
      error: () => { this.error = "Record details could not be loaded."; this.loading = false; },
    });
  }
  saveRecord(value: Record<string, unknown>): void {
    if (this.saving) return;
    this.saving = true;
    const d = value as any;
    const operation=this.editingId===null?this.api.createOrganizer(String(d.name)):this.api.updateOrganizer(Number(this.editingId),String(d.name));
    operation.subscribe({
      next: () => { this.saving = false; this.editorOpen = false; this.load(); },
      error: () => { this.saving = false; this.error = "Record could not be saved. Check the supplied values."; },
    });
  }
  remove(row: any): void {
    if (!confirm("Delete organizer " + row.name + "?")) return;
    this.api.deleteOrganizer(Number(row.id)).subscribe({
      next: () => this.load(),
      error: () => { this.error = "Record could not be deleted."; },
    });
  }
}