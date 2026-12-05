import { CommonModule } from "@angular/common";
import { Component, EventEmitter, Input, Output, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { StadiumService } from "../core/stadium.service";
import { Stadium, StadiumRequest } from "../core/stadium.models";

@Component({
  selector: "app-stadium-form",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./stadium-form.component.html",
  styleUrl: "./stadium-form.component.css",
})
export class StadiumFormComponent {
  @Input() stadium: Stadium | null = null;
  @Output() saved = new EventEmitter<Stadium>();
  @Output() cancelled = new EventEmitter<void>();
  private readonly stadiumService = inject(StadiumService);

  name = "";
  city = "";
  capacity: number | null = null;
  builderId = "";
  teamId = "";
  saving = false;
  error = "";

  ngOnInit(): void {
    if (!this.stadium) return;
    this.name = this.stadium.name;
    this.city = this.stadium.city;
    this.capacity = this.stadium.capacity;
    this.builderId = this.stadium.builderId ?? "";
    this.teamId = this.stadium.teamId ?? "";
  }

  submit(): void {
    if (this.saving || !this.name.trim() || !this.city.trim() || !this.capacity || this.capacity < 1) return;
    const request: StadiumRequest = {
      name: this.name.trim(), city: this.city.trim(), capacity: this.capacity,
      builderId: this.builderId.trim() || null, teamId: this.teamId.trim() || null,
    };
    this.saving = true;
    this.error = "";
    const action = this.stadium
      ? this.stadiumService.updateStadium(this.stadium.id, request)
      : this.stadiumService.createStadium(request);
    action.subscribe({
      next: (stadium) => { this.saving = false; this.saved.emit(stadium); },
      error: () => { this.saving = false; this.error = "The Stadium service rejected the request. Check the fields and service connection."; },
    });
  }
}
