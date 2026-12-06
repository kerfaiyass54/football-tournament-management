import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { forkJoin, of } from "rxjs";
import { catchError } from "rxjs/operators";
import { ActorIdentityService } from "../../../shared/services/actor-identity.service";
import { BuilderWorkspaceApi } from "../core/builder-workspace.api";
import { Operation, Stadium } from "../core/stadium.models";

interface CalendarOperation extends Operation { stadiumName: string; city: string; }
interface CalendarCell { key: string; day: number; inMonth: boolean; today: boolean; operations: CalendarOperation[]; }

@Component({ selector: "app-builder-calendar-page", standalone: true, imports: [CommonModule], templateUrl: "./calendar-page.html", styleUrl: "./calendar-page.css" })
export class BuilderCalendarPage implements OnInit {
  private readonly api = inject(BuilderWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly identity = inject(ActorIdentityService);
  builderId = 0;
  loading = false;
  error = "";
  operations: CalendarOperation[] = [];
  month = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  cells: CalendarCell[] = [];
  readonly weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

  ngOnInit(): void {
    this.builderId = Number(this.identity.resolve("builder", this.route.snapshot.queryParamMap.get("builderId")));
    if (!Number.isInteger(this.builderId) || this.builderId <= 0) { this.error = "Open the finishing calendar from your builder workspace."; return; }
    this.load();
  }
  load(): void {
    this.loading = true; this.error = "";
    forkJoin({ page: this.api.stadiums(0, 100), linked: this.api.linkedStadiums(this.builderId) }).subscribe({
      next: ({ page, linked }) => {
        const ids = new Set(linked ?? []);
        const stadiums = (page.content ?? []).filter(s => ids.has(s.id));
        if (!stadiums.length) { this.operations = []; this.build(); this.loading = false; return; }
        forkJoin(stadiums.map(stadium => this.api.operations(stadium.id).pipe(
          catchError(() => of({ content: [] as Operation[] }))
        ))).subscribe({
          next: pages => {
            this.operations = pages.flatMap((result: any, index) =>
              (result.content ?? []).map((operation: Operation) => ({ ...operation, stadiumName: stadiums[index].name, city: stadiums[index].city }))
            ).sort((a,b) => a.startTime.localeCompare(b.startTime));
            this.build(); this.loading = false;
          },
          error: () => { this.error = "Venue finishing schedules could not be aggregated."; this.loading = false; }
        });
      },
      error: () => { this.error = "Linked stadiums could not be loaded."; this.loading = false; }
    });
  }
  get monthLabel(): string { return this.month.toLocaleDateString(undefined, { month: "long", year: "numeric" }); }
  get upcoming(): number { return this.operations.filter(o => o.status === "PLANNED" || o.status === "IN_PROGRESS").length; }
  get completed(): number { return this.operations.filter(o => o.status === "COMPLETED").length; }
  previous(): void { this.month = new Date(this.month.getFullYear(), this.month.getMonth()-1, 1); this.build(); }
  next(): void { this.month = new Date(this.month.getFullYear(), this.month.getMonth()+1, 1); this.build(); }
  today(): void { this.month = new Date(new Date().getFullYear(), new Date().getMonth(), 1); this.build(); }
  private build(): void {
    const y=this.month.getFullYear(), m=this.month.getMonth(), first=new Date(y,m,1);
    const start=new Date(y,m,1-((first.getDay()+6)%7)), today=this.key(new Date());
    this.cells=Array.from({length:42},(_,i)=>{
      const date=new Date(start); date.setDate(start.getDate()+i); const key=this.key(date);
      return { key, day:date.getDate(), inMonth:date.getMonth()===m, today:key===today,
        operations:this.operations.filter(o=>o.startTime.slice(0,10)===key).sort((a,b)=>a.startTime.localeCompare(b.startTime)) };
    });
  }
  private key(date:Date):string { return [date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),String(date.getDate()).padStart(2,"0")].join("-"); }
  label(value:string):string { return value.replace(/_/g," ").toLowerCase().replace(/\b\w/g,c=>c.toUpperCase()); }
}