import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { PaginatedTableComponent, TableColumn } from "../../../shared/components/paginated-table/paginated-table.component";
import { AdminRecordEditorComponent, AdminEditorField } from "../shared/admin-record-editor.component";
import { AdminWorkspaceApi, SupporterUpsertRequest } from "../core/admin-workspace.api";

@Component({
  selector: "app-supporters-manage",
  standalone: true,
  imports: [CommonModule, PaginatedTableComponent, AdminRecordEditorComponent],
  templateUrl: "./supporters-manage.html",
  styleUrl: "./supporters-manage.css",
})
export class SupportersManage implements OnInit {
  readonly columns: TableColumn[] = [{ key: "name", label: "Supporter" }, { key: "age", label: "Age" }, { key: "nationality", label: "Nationality" }, { key: "location", label: "Location" }];
  readonly editorFields: AdminEditorField[] = [
    { key: "name", label: "Name", type: "text", required: true },
    { key: "age", label: "Age", type: "number", required: true },
    { key: "nationality", label: "Nationality", type: "text", required: true },
    { key: "locationId", label: "Location ID (optional)", type: "text", required: false }
  ];
  private readonly api = inject(AdminWorkspaceApi);
  supporters: any[] = [];
  loading = false;
  saving = false;
  error = "";
  total = 0;
  page = 0;
  totalPages = 1;
  editorOpen = false;
  editingId: string | null = null;
  editorValue: Record<string, unknown> = {name:"",age:18,nationality:"",locationId:""};

  ngOnInit(): void { this.load(); }
  load(): void {
    this.loading = true;
    this.error = "";
    this.api.supporters(this.page, 20).subscribe({
      next: (r) => {
        this.supporters = (r.content ?? []).map((record: any) => (({id:record.id,name:record.name,age:record.age,nationality:record.nationality,location:record.locationId?"Assigned":"Not assigned"})));
        this.total = r.totalElements ?? this.supporters.length;
        this.totalPages = r.totalPages ?? 1;
        this.loading = false;
      },
      error: () => { this.error = "Supporters service is unavailable."; this.loading = false; },
    });
  }
  goToPage(nextPage: number): void { this.page = nextPage; this.load(); }
  openCreate(): void { this.editingId = null; this.editorValue = {name:"",age:18,nationality:"",locationId:""}; this.editorOpen = true; }
  edit(row: any): void {
    const id = String(row.id);
    this.loading = true;
    this.api.getSupporter(id).subscribe({
      next: (record: any) => { this.editingId = id; this.editorValue = { ...{name:"",age:18,nationality:"",locationId:""}, ...record }; this.editorOpen = true; this.loading = false; },
      error: () => { this.error = "Record details could not be loaded."; this.loading = false; },
    });
  }
  saveRecord(value: Record<string, unknown>): void {
    if (this.saving) return;
    this.saving = true;
    const d = value as any;
    const request: SupporterUpsertRequest = ({name:d.name,age:Number(d.age),nationality:d.nationality,...(d.locationId?{locationId:d.locationId}:{})});
    const operation = this.editingId === null
      ? this.api.createSupporter(request)
      : this.api.updateSupporter(String(this.editingId), request);
    operation.subscribe({
      next: () => { this.saving = false; this.editorOpen = false; this.load(); },
      error: () => { this.saving = false; this.error = "Record could not be saved. Check the supplied values."; },
    });
  }
  remove(row: any): void {
    if (!confirm("Delete supporter " + row.name + "?")) return;
    this.api.deleteSupporter(String(row.id)).subscribe({
      next: () => this.load(),
      error: () => { this.error = "Record could not be deleted."; },
    });
  }
}