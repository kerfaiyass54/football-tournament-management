import { Component, EventEmitter, Input, Output } from "@angular/core";

@Component({
  selector: "app-paginated-table",
  standalone: true,
  templateUrl: "./paginated-table.component.html",
  styleUrl: "./paginated-table.component.css",
})
export class PaginatedTableComponent {
  @Input() columns: string[] = [];
  @Input() rows: ReadonlyArray<
    Record<string, string | number | boolean | null | undefined>
  > = [];
  @Input() page = 0;
  @Input() totalPages = 1;
  @Input() emptyLabel = "No records found";
  @Output() pageChange = new EventEmitter<number>();
}
