import { Component, EventEmitter, Input, Output } from '@angular/core';

@Component({
  selector: 'app-paginated-table',
  standalone: true,
  template: `
    <div class="table-wrap">
      <table>
        <thead><tr>@for (column of columns; track column) { <th scope="col">{{ column }}</th> }</tr></thead>
        <tbody>
          @for (row of rows; track $index) {
            <tr>@for (column of columns; track column) { <td>{{ row[column] ?? '—' }}</td> }</tr>
          } @empty {
            <tr><td class="empty" [attr.colspan]="columns.length || 1">{{ emptyLabel }}</td></tr>
          }
        </tbody>
      </table>
    </div>
    <footer class="pagination">
      <span>Page {{ page + 1 }} of {{ totalPages }}</span>
      <div>
        <button type="button" [disabled]="page <= 0" (click)="pageChange.emit(page - 1)">Previous</button>
        <button type="button" [disabled]="page + 1 >= totalPages" (click)="pageChange.emit(page + 1)">Next</button>
      </div>
    </footer>
  `,
  styles: [`
    .table-wrap { overflow-x: auto; } table { width: 100%; border-collapse: collapse; text-align: left; }
    th,td { padding: .8rem 1rem; border-bottom: 1px solid #e5e7eb; white-space: nowrap; }
    th { color: #6b7280; font-size: .75rem; text-transform: uppercase; letter-spacing: .04em; }
    td { color: #1f2937; font-size: .875rem; } .empty { text-align: center; color: #6b7280; }
    .pagination { display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding-top: 1rem; color: #6b7280; font-size: .875rem; }
    button { border: 1px solid #d1d5db; border-radius: .5rem; background: white; padding: .45rem .75rem; margin-left: .4rem; cursor: pointer; }
    button:disabled { opacity: .45; cursor: not-allowed; }
  `]
})
export class PaginatedTableComponent {
  @Input() columns: string[] = [];
  @Input() rows: ReadonlyArray<Record<string, string | number | boolean | null | undefined>> = [];
  @Input() page = 0;
  @Input() totalPages = 1;
  @Input() emptyLabel = 'No records found';
  @Output() pageChange = new EventEmitter<number>();
}
