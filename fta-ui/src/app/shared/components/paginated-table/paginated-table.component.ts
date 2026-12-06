import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, Output } from "@angular/core";

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
}

@Component({
  selector: "app-paginated-table",
  standalone: true,
  imports: [CommonModule],
  templateUrl: "./paginated-table.component.html",
  styleUrl: "./paginated-table.component.css",
})
export class PaginatedTableComponent {
  @Input() columns: TableColumn[] = [];
  @Input() rows: ReadonlyArray<Record<string, unknown>> = [];
  @Input() page = 0;
  @Input() totalPages = 1;
  @Input() totalElements = 0;
  @Input() pageSize = 20;
  @Input() loading = false;
  @Input() emptyLabel = "No records found";
  @Input() showActions = false;
  @Input() searchable = true;

  @Output() pageChange = new EventEmitter<number>();
  @Output() rowEdit = new EventEmitter<Record<string, unknown>>();
  @Output() rowDelete = new EventEmitter<Record<string, unknown>>();

  searchTerm = "";
  sortKey = "";
  sortDirection: "asc" | "desc" = "asc";

  get visibleRows(): ReadonlyArray<Record<string, unknown>> {
    const query = this.searchTerm.trim().toLocaleLowerCase();
    const filtered = this.rows.filter((row) =>
      !query || this.columns.some((column) =>
        String(row[column.key] ?? "").toLocaleLowerCase().includes(query),
      ),
    );
    if (!this.sortKey) return filtered;
    return [...filtered].sort((a, b) => {
      const left = a[this.sortKey];
      const right = b[this.sortKey];
      const comparison = typeof left === "number" && typeof right === "number"
        ? left - right
        : String(left ?? "").localeCompare(String(right ?? ""), undefined, {
            numeric: true,
            sensitivity: "base",
          });
      return this.sortDirection === "asc" ? comparison : -comparison;
    });
  }

  sortBy(column: TableColumn): void {
    if (column.sortable === false) return;
    if (this.sortKey === column.key) {
      this.sortDirection = this.sortDirection === "asc" ? "desc" : "asc";
    } else {
      this.sortKey = column.key;
      this.sortDirection = "asc";
    }
  }

  trackRow(index: number, row: Record<string, unknown>): unknown {
    return row["id"] ?? index;
  }
}
