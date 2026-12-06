import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { PaginatedTableComponent, TableColumn } from "../../../shared/components/paginated-table/paginated-table.component";
import { AdminRecordEditorComponent, AdminEditorField } from "../shared/admin-record-editor.component";
import { AdminWorkspaceApi } from "../core/admin-workspace.api";

@Component({
  selector: "app-players-manage",
  standalone: true,
  imports: [CommonModule, PaginatedTableComponent, AdminRecordEditorComponent],
  templateUrl: "./players-manage.html",
  styleUrl: "./players-manage.css",
})
export class PlayersManage implements OnInit {
  readonly columns: TableColumn[] = [{ key: "name", label: "Player" }, { key: "position", label: "Position" }, { key: "nationality", label: "Nationality" }, { key: "team", label: "Team" }, { key: "ability", label: "Ability" }, { key: "value", label: "Market value" }, { key: "status", label: "Status" }];
  readonly editorFields: AdminEditorField[] = [
    { key: "name", label: "Name", type: "text", required: true },
    { key: "age", label: "Age", type: "number", required: true },
    { key: "nationality", label: "Nationality", type: "text", required: true },
    { key: "position", label: "Position", type: "select", required: true, options: ["GK", "RB", "LB", "CB", "SW", "CM", "CDM", "CAM", "LMF", "RMF", "ST", "CF", "SS", "LWF", "RWF"] },
    { key: "number", label: "Squad number", type: "number", required: true },
    { key: "ability", label: "Ability", type: "number", required: false },
    { key: "situation", label: "Situation", type: "select", required: true, options: ["RETIRED", "YOUTH", "AVAILABLE", "BENCH", "LINEUP", "FREE"] },
    { key: "marketValue", label: "Market value (€)", type: "number", required: true },
    { key: "height", label: "Height (cm)", type: "number", required: false },
    { key: "weight", label: "Weight (kg)", type: "number", required: false },
    { key: "status", label: "Status", type: "select", required: true, options: ["BANNED", "PLAYING", "PUNISHED", "NEW", "FREE_AGENT"] },
    { key: "yearOfBirth", label: "Year of birth", type: "number", required: true },
    { key: "teamId", label: "Team ID (optional)", type: "text", required: false }
  ];
  private readonly api = inject(AdminWorkspaceApi);
  players: any[] = [];
  highestMarketValue: number | null = null;
  loading = false;
  saving = false;
  error = "";
  total = 0;
  page = 0;
  totalPages = 1;
  editorOpen = false;
  editingId: string | number | null = null;
  editorValue: Record<string, unknown> = {name:"",age:18,nationality:"",position:"CM",number:0,ability:50,situation:"AVAILABLE",marketValue:0,height:175,weight:70,status:"NEW",yearOfBirth:new Date().getFullYear()-18,teamId:""};

  ngOnInit(): void { this.load(); this.loadStats(); }
  loadStats(): void { this.api.highestPlayerMarketValue().subscribe({ next: (value) => this.highestMarketValue = value, error: () => this.highestMarketValue = null }); }

  load(): void {
    this.loading = true;
    this.error = "";
    this.api.players(this.page, 20).subscribe({
      next: (r) => {
        this.players=(r.content??[]).map((p:any)=>({id:p.id,name:p.name,position:p.position,nationality:p.nationality,team:p.teamId?"Assigned":"—",ability:p.ability??0,value:new Intl.NumberFormat("en",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(p.marketValue??0),status:p.status}));
        this.total = r.totalElements ?? this.players.length;
        this.totalPages = r.totalPages ?? 1;
        this.loading = false;
      },
      error: () => { this.error = "Players service is unavailable. Check its configured service URL."; this.loading = false; },
    });
  }

  goToPage(nextPage: number): void { this.page = nextPage; this.load(); }
  openCreate(): void {
    this.editingId = null;
    this.editorValue = {name:"",age:18,nationality:"",position:"CM",number:0,ability:50,situation:"AVAILABLE",marketValue:0,height:175,weight:70,status:"NEW",yearOfBirth:new Date().getFullYear()-18,teamId:""};
    this.editorOpen = true;
  }
  edit(row: any): void {
    const id = String(row.id);
    this.loading = true;
    this.api.getPlayer(id).subscribe({
      next: (record: any) => {
        this.editingId = id;
        this.editorValue = { ...{name:"",age:18,nationality:"",position:"CM",number:0,ability:50,situation:"AVAILABLE",marketValue:0,height:175,weight:70,status:"NEW",yearOfBirth:new Date().getFullYear()-18,teamId:""}, ...record };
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
    const request=({name:d.name,age:Number(d.age),nationality:d.nationality,position:d.position,number:Number(d.number),ability:Number(d.ability),situation:d.situation,marketValue:Number(d.marketValue),height:Number(d.height),weight:Number(d.weight),status:d.status,yearOfBirth:Number(d.yearOfBirth),...(d.teamId?{teamId:d.teamId}:{})}); const operation=this.editingId===null?this.api.createPlayer(request):this.api.updatePlayer(String(this.editingId),request);
    operation.subscribe({
      next: () => { this.saving = false; this.editorOpen = false; this.load(); },
      error: () => { this.saving = false; this.error = "Record could not be saved. Check the supplied values."; },
    });
  }
  remove(row: any): void {
    if (!confirm("Delete player " + row.name + "?")) return;
    this.api.deletePlayer(String(row.id)).subscribe({
      next: () => this.load(),
      error: () => { this.error = "Record could not be deleted."; },
    });
  }
}