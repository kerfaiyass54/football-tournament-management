import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { PaginatedTableComponent, TableColumn } from "../../../shared/components/paginated-table/paginated-table.component";
import { AdminRecordEditorComponent, AdminEditorField } from "../shared/admin-record-editor.component";
import { AdminWorkspaceApi, BuilderUpsertRequest } from "../core/admin-workspace.api";

@Component({
  selector: "app-builders-manage",
  standalone: true,
  imports: [CommonModule, PaginatedTableComponent, AdminRecordEditorComponent],
  templateUrl: "./builders-manage.html",
  styleUrl: "./builders-manage.css",
})
export class BuildersManage implements OnInit {
  readonly columns: TableColumn[] = [{ key: "name", label: "Builder" }, { key: "nationality", label: "Nationality" }, { key: "expertise", label: "Expertise" }, { key: "yearEstablished", label: "Established" }, { key: "price", label: "Price" }];
  readonly editorFields: AdminEditorField[] = [
    { key: "name", label: "Name", type: "text", required: true },
    { key: "nationality", label: "Nationality", type: "text", required: true },
    { key: "expertise", label: "Expertise", type: "select", required: true, options: ["STRUCTURE", "TURF", "DRAINAGE", "LIGHTING", "SAFETY", "PROJECT_MANAGE", "REGULATION", "INNOVATION", "SUSTAINABILITY"] },
    { key: "yearEstablished", label: "Established year", type: "number", required: true },
    { key: "price", label: "Price (€)", type: "number", required: true }
  ];
  private readonly api = inject(AdminWorkspaceApi);
  builders: any[] = [];
  structureCount: number | null = null;
  turfCount: number | null = null;
  yearRange: { minYear: number; maxYear: number } | null = null;
  commonNationality = "";
  loading = false;
  saving = false;
  error = "";
  total = 0;
  page = 0;
  totalPages = 1;
  editorOpen = false;
  editingId: number | null = null;
  editorValue: Record<string, unknown> = {name:"",nationality:"",expertise:"STRUCTURE",yearEstablished:new Date().getFullYear(),price:1};

  ngOnInit(): void { this.load(); this.loadStats(); }
  loadStats(): void {
    this.api.builderExpertiseStats("STRUCTURE").subscribe({ next: (stats) => this.structureCount = stats.numberOfBuilders, error: () => this.structureCount = null });
    this.api.builderExpertiseStats("TURF").subscribe({ next: (stats) => this.turfCount = stats.numberOfBuilders, error: () => this.turfCount = null });
    this.api.builderAgeRange().subscribe({ next: (range) => this.yearRange = range, error: () => this.yearRange = null });
    this.api.mostCommonBuilderNationality().subscribe({ next: (nationality) => this.commonNationality = nationality, error: () => this.commonNationality = "" });
  }
  load(): void {
    this.loading = true;
    this.error = "";
    this.api.builders(this.page, 20).subscribe({
      next: (r) => {
        this.builders = (r.content ?? []).map((record: any) => (({id:record.id,name:record.name,nationality:record.nationality,expertise:record.expertise,yearEstablished:record.yearEstablished,price:new Intl.NumberFormat("en",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(record.price)})));
        this.total = r.totalElements ?? this.builders.length;
        this.totalPages = r.totalPages ?? 1;
        this.loading = false;
      },
      error: () => { this.error = "Builders service is unavailable."; this.loading = false; },
    });
  }
  goToPage(nextPage: number): void { this.page = nextPage; this.load(); }
  openCreate(): void { this.editingId = null; this.editorValue = {name:"",nationality:"",expertise:"STRUCTURE",yearEstablished:new Date().getFullYear(),price:1}; this.editorOpen = true; }
  edit(row: any): void {
    const id = Number(row.id);
    this.loading = true;
    this.api.getBuilder(id).subscribe({
      next: (record: any) => { this.editingId = id; this.editorValue = { ...{name:"",nationality:"",expertise:"STRUCTURE",yearEstablished:new Date().getFullYear(),price:1}, ...record }; this.editorOpen = true; this.loading = false; },
      error: () => { this.error = "Record details could not be loaded."; this.loading = false; },
    });
  }
  saveRecord(value: Record<string, unknown>): void {
    if (this.saving) return;
    this.saving = true;
    const d = value as any;
    const request: BuilderUpsertRequest = ({name:d.name,nationality:d.nationality,expertise:d.expertise,yearEstablished:Number(d.yearEstablished),price:Number(d.price)});
    const operation = this.editingId === null
      ? this.api.createBuilder(request)
      : this.api.updateBuilder(Number(this.editingId), request);
    operation.subscribe({
      next: () => { this.saving = false; this.editorOpen = false; this.load(); },
      error: () => { this.saving = false; this.error = "Record could not be saved. Check the supplied values."; },
    });
  }
  remove(row: any): void {
    if (!confirm("Delete builder " + row.name + "?")) return;
    this.api.deleteBuilder(Number(row.id)).subscribe({
      next: () => this.load(),
      error: () => { this.error = "Record could not be deleted."; },
    });
  }
}