import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { PaginatedTableComponent, TableColumn } from "../../../shared/components/paginated-table/paginated-table.component";
import { AdminRecordEditorComponent, AdminEditorField } from "../shared/admin-record-editor.component";
import { AdminWorkspaceApi } from "../core/admin-workspace.api";

@Component({
  selector: "app-managers-manage",
  standalone: true,
  imports: [CommonModule, PaginatedTableComponent, AdminRecordEditorComponent],
  templateUrl: "./managers-manage.html",
  styleUrl: "./managers-manage.css",
})
export class ManagersManage implements OnInit {
  readonly columns: TableColumn[] = [{ key: "name", label: "Manager" }, { key: "birth", label: "Year of birth" }, { key: "nationality", label: "Nationality" }, { key: "career", label: "Career" }, { key: "teams", label: "Teams" }, { key: "status", label: "Status" }];
  readonly editorFields: AdminEditorField[] = [
    { key: "name", label: "Name", type: "text", required: true },
    { key: "yearOfBirth", label: "Year of birth", type: "number", required: true },
    { key: "nationality", label: "Nationality", type: "text", required: true }
  ];
  private readonly api = inject(AdminWorkspaceApi);
  managers: any[] = [];
  readonly managerStatuses = ["TAKEN", "FREE", "RETIRED", "BANNED"];
  statusStats: Array<{ status: string; count: number | null }> = this.managerStatuses.map((status) => ({ status, count: null }));
  loading = false;
  saving = false;
  error = "";
  total = 0;
  page = 0;
  totalPages = 1;
  editorOpen = false;
  editingId: string | number | null = null;
  editorValue: Record<string, unknown> = {name:"",yearOfBirth:1980,nationality:""};

  ngOnInit(): void { this.load(); this.loadStats(); }
  loadStats(): void {
    for (const status of this.managerStatuses) {
      this.api.managerCountByStatus(status).subscribe({
        next: (count) => this.statusStats = this.statusStats.map((item) => item.status === status ? { ...item, count } : item),
        error: () => this.statusStats = this.statusStats.map((item) => item.status === status ? { ...item, count: null } : item),
      });
    }
  }

  load(): void {
    this.loading = true;
    this.error = "";
    this.api.managers(this.page, 20).subscribe({
      next: (r) => {
        this.managers=(r.content??[]).map((m:any)=>({id:m.id,name:m.name,birth:m.yearOfBirth,nationality:m.nationality,career:"—",teams:"—",status:m.status??"Registered"}));
        this.total = r.totalElements ?? this.managers.length;
        this.totalPages = r.totalPages ?? 1;
        this.loading = false;
      },
      error: () => { this.error = "Managers service is unavailable. Check its configured service URL."; this.loading = false; },
    });
  }

  goToPage(nextPage: number): void { this.page = nextPage; this.load(); }
  openCreate(): void {
    this.editingId = null;
    this.editorValue = {name:"",yearOfBirth:1980,nationality:""};
    this.editorOpen = true;
  }
  edit(row: any): void {
    const id = String(row.id);
    this.loading = true;
    this.api.getManager(id).subscribe({
      next: (record: any) => {
        this.editingId = id;
        this.editorValue = { ...{name:"",yearOfBirth:1980,nationality:""}, ...record };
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
    const request=({name:d.name,yearOfBirth:Number(d.yearOfBirth),nationality:d.nationality}); const operation=this.editingId===null?this.api.createManager(request):this.api.updateManager(String(this.editingId),request);
    operation.subscribe({
      next: () => { this.saving = false; this.editorOpen = false; this.load(); },
      error: () => { this.saving = false; this.error = "Record could not be saved. Check the supplied values."; },
    });
  }
  remove(row: any): void {
    if (!confirm("Delete manager " + row.name + "?")) return;
    this.api.deleteManager(String(row.id)).subscribe({
      next: () => this.load(),
      error: () => { this.error = "Record could not be deleted."; },
    });
  }
}