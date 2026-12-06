import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { forkJoin, of } from "rxjs";
import { catchError } from "rxjs/operators";
import { ManagerTeamWorkspace, ManagerWorkspaceApi } from "../../core/manager-workspace.api";

@Component({
  selector: "app-manager-training-live",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./manager-training-live.component.html",
  styleUrl: "./manager-training-live.component.css",
})
export class ManagerTrainingLiveComponent implements OnInit {
  private readonly api = inject(ManagerWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);
  teams: ManagerTeamWorkspace[] = [];
  fields: any[] = [];
  trainings: any[] = [];
  selectedTeamId = "";
  loading = false;
  saving = false;
  error = "";
  success = "";
  draft = { date: new Date().toISOString().slice(0, 10), duration: 90, exerciseType: "", fieldId: "" };

  ngOnInit(): void {
    const managerId = this.actorIdentity.resolve("manager", this.route.snapshot.queryParamMap.get("managerId"));
    if (!managerId) { this.error = "Open training management with a managerId query parameter."; return; }
    this.loading = true;
    forkJoin({
      teams: this.api.teamsForManager(managerId),
      fields: this.api.fields().pipe(catchError(() => of([]))),
    }).subscribe({
      next: ({ teams, fields }) => {
        this.teams = teams ?? []; this.fields = fields ?? [];
        this.selectedTeamId = this.teams[0]?.teamId ?? "";
        this.draft.fieldId = this.fields[0]?.id ?? "";
        this.loading = false;
        this.loadTrainings();
      },
      error: () => { this.loading = false; this.error = "Training workspace could not be initialized."; },
    });
  }

  get selectedTeam(): ManagerTeamWorkspace | undefined { return this.teams.find((team) => team.teamId === this.selectedTeamId); }
  get fieldName(): (id: string) => string { return (id) => this.fields.find((field) => field.id === id)?.city ? `Training field in ${this.fields.find((field) => field.id === id)?.city}` : "Field unavailable"; }

  loadTrainings(): void {
    if (!this.selectedTeamId) { this.trainings = []; return; }
    this.api.trainings(this.selectedTeamId).subscribe({
      next: (response: any) => this.trainings = Array.isArray(response) ? response : (response?.content ?? []),
      error: () => this.error = "Training sessions could not be loaded.",
    });
  }

  assign(): void {
    if (!this.selectedTeamId || !this.draft.fieldId || !this.draft.exerciseType.trim() || this.saving) return;
    this.saving = true; this.error = ""; this.success = "";
    this.api.assignTraining({ ...this.draft, teamId: this.selectedTeamId }).subscribe({
      next: () => { this.saving = false; this.success = "Training session assigned."; this.draft = { ...this.draft, exerciseType: "" }; this.loadTrainings(); },
      error: () => { this.saving = false; this.error = "Training session could not be assigned. Verify the field and schedule."; },
    });
  }
}
