import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { PaginatedTableComponent, TableColumn } from "../../../shared/components/paginated-table/paginated-table.component";
import { AdminRecordEditorComponent, AdminEditorField } from "../shared/admin-record-editor.component";
import { AdminWorkspaceApi, TeamRankingRecord } from "../core/admin-workspace.api";

@Component({
  selector: "app-teams-manage",
  standalone: true,
  imports: [CommonModule, PaginatedTableComponent, AdminRecordEditorComponent],
  templateUrl: "./teams-manage.html",
  styleUrl: "./teams-manage.css",
})
export class TeamsManage implements OnInit {
  readonly columns: TableColumn[] = [{ key: "name", label: "Team" }, { key: "city", label: "City" }, { key: "rank", label: "Ranking" }, { key: "players", label: "Squad" }, { key: "manager", label: "Manager" }, { key: "stadium", label: "Stadium" }, { key: "budget", label: "Budget" }, { key: "status", label: "Status" }];
  readonly editorFields: AdminEditorField[] = [
    { key: "name", label: "Team name", type: "text", required: true },
    { key: "city", label: "City", type: "text", required: true },
    { key: "establishYear", label: "Established year", type: "number", required: true },
    { key: "color1", label: "Primary color", type: "color", required: true },
    { key: "color2", label: "Secondary color", type: "color", required: true },
    { key: "budget", label: "Budget (€)", type: "number", required: true }
  ];
  private readonly api = inject(AdminWorkspaceApi);
  teams: any[] = [];
  topTeams: TeamRankingRecord[] = [];
  loading = false;
  saving = false;
  error = "";
  total = 0;
  page = 0;
  totalPages = 1;
  editorOpen = false;
  editingId: string | number | null = null;
  editorValue: Record<string, unknown> = {name:"",city:"",establishYear:new Date().getFullYear(),color1:"#2b6b4b",color2:"#c7f27a",budget:0};

  ngOnInit(): void { this.load(); this.loadStats(); }
  loadStats(): void { this.api.teamRankings(0, 5).subscribe({ next: (response) => this.topTeams = response.content ?? [], error: () => this.topTeams = [] }); }

  load(): void {
    this.loading = true;
    this.error = "";
    this.api.teams(this.page, 20).subscribe({
      next: (r) => {
        this.teams=(r.content??[]).map((t:any)=>({id:t.id,name:t.name,city:t.city,rank:t.ranking==null?"—":String(t.ranking),players:t.playerIds?.length??0,manager:t.managerIds?.length?"Assigned":"—",stadium:t.stadiumId?"Assigned":"—",budget:t.budget==null?"—":new Intl.NumberFormat("en",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(t.budget),status:t.status}));
        this.total = r.totalElements ?? this.teams.length;
        this.totalPages = r.totalPages ?? 1;
        this.loading = false;
      },
      error: () => { this.error = "Teams service is unavailable. Check its configured service URL."; this.loading = false; },
    });
  }

  goToPage(nextPage: number): void { this.page = nextPage; this.load(); }
  openCreate(): void {
    this.editingId = null;
    this.editorValue = {name:"",city:"",establishYear:new Date().getFullYear(),color1:"#2b6b4b",color2:"#c7f27a",budget:0};
    this.editorOpen = true;
  }
  edit(row: any): void {
    const id = String(row.id);
    this.loading = true;
    this.api.getTeam(id).subscribe({
      next: (record: any) => {
        this.editingId = id;
        this.editorValue = { ...{name:"",city:"",establishYear:new Date().getFullYear(),color1:"#2b6b4b",color2:"#c7f27a",budget:0}, ...record };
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
    const request=({name:d.name,city:d.city,establishYear:Number(d.establishYear),color1:d.color1,color2:d.color2,budget:Number(d.budget)}); const operation=this.editingId===null?this.api.createTeam(request):this.api.updateTeam(String(this.editingId),request);
    operation.subscribe({
      next: () => { this.saving = false; this.editorOpen = false; this.load(); },
      error: () => { this.saving = false; this.error = "Record could not be saved. Check the supplied values."; },
    });
  }
  remove(row: any): void {
    if (!confirm("Delete team " + row.name + "?")) return;
    this.api.deleteTeam(String(row.id)).subscribe({
      next: () => this.load(),
      error: () => { this.error = "Record could not be deleted."; },
    });
  }
}