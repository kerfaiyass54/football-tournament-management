import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { PaginatedTableComponent, TableColumn } from "../../../shared/components/paginated-table/paginated-table.component";
import { AdminRecordEditorComponent, AdminEditorField } from "../shared/admin-record-editor.component";
import { AdminWorkspaceApi } from "../core/admin-workspace.api";

@Component({
  selector: "app-referees-manage",
  standalone: true,
  imports: [CommonModule, PaginatedTableComponent, AdminRecordEditorComponent],
  templateUrl: "./referees-manage.html",
  styleUrl: "./referees-manage.css",
})
export class RefereesManage implements OnInit {
  readonly columns: TableColumn[] = [{ key: "name", label: "Referee" }, { key: "region", label: "Nationality" }, { key: "organizer", label: "Organizer" }];
  readonly editorFields: AdminEditorField[] = [
    { key: "name", label: "Name", type: "text", required: true },
    { key: "nationality", label: "Nationality", type: "text", required: true },
    { key: "organizerId", label: "Organizer ID", type: "number", required: true }
  ];
  private readonly api = inject(AdminWorkspaceApi);
  referees: any[] = [];
  loading = false;
  saving = false;
  error = "";
  total = 0;
  page = 0;
  totalPages = 1;
  editorOpen = false;
  editingId: string | number | null = null;
  editorValue: Record<string, unknown> = {name:"",nationality:"",organizerId:0};

  ngOnInit(): void { this.load(); }

  load(): void {
    this.loading = true;
    this.error = "";
    this.api.referees(this.page, 20).subscribe({
      next: (r) => {
        this.referees=(r.content??[]).map((x:any)=>({id:x.id,name:x.name,region:x.nationality,organizer:x.organizerId?"Assigned":"Not assigned"}));
        this.total = r.totalElements ?? this.referees.length;
        this.totalPages = r.totalPages ?? 1;
        this.loading = false;
      },
      error: () => { this.error = "Referees service is unavailable. Check its configured service URL."; this.loading = false; },
    });
  }

  goToPage(nextPage: number): void { this.page = nextPage; this.load(); }
  openCreate(): void {
    this.editingId = null;
    this.editorValue = {name:"",nationality:"",organizerId:0};
    this.editorOpen = true;
  }
  edit(row: any): void {
    const id = Number(row.id);
    this.loading = true;
    this.api.getReferee(id).subscribe({
      next: (record: any) => {
        this.editingId = id;
        this.editorValue = { ...{name:"",nationality:"",organizerId:0}, ...record };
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
    const request=({name:d.name,nationality:d.nationality,organizerId:Number(d.organizerId)}); const operation=this.editingId===null?this.api.createReferee(request):this.api.updateReferee(Number(this.editingId),request);
    operation.subscribe({
      next: () => { this.saving = false; this.editorOpen = false; this.load(); },
      error: () => { this.saving = false; this.error = "Record could not be saved. Check the supplied values."; },
    });
  }
  remove(row: any): void {
    if (!confirm("Delete referee " + row.name + "?")) return;
    this.api.deleteReferee(Number(row.id)).subscribe({
      next: () => this.load(),
      error: () => { this.error = "Record could not be deleted."; },
    });
  }
}