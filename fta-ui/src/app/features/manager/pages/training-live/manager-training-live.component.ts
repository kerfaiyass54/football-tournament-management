import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { forkJoin, of } from "rxjs";
import { catchError } from "rxjs/operators";
import { ManagerTeamWorkspace, ManagerWorkspaceApi } from "../../core/manager-workspace.api";
import { ManagerTrainingCreateComponent } from "./manager-training-create.component";

@Component({
  selector: "app-manager-training-live",
  standalone: true,
  imports: [CommonModule, FormsModule, ManagerTrainingCreateComponent],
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
  error = "";

  ngOnInit(): void {
    const managerId = this.actorIdentity.resolve("manager", this.route.snapshot.queryParamMap.get("managerId"));
    if (!managerId) {
      this.error = "No manager identity is configured. Set managerId in the actor configuration or pass it in the URL.";
      return;
    }
    this.loading = true;
    forkJoin({
      teams: this.api.teamsForManager(managerId),
      fields: this.api.fields().pipe(catchError(() => of([]))),
    }).subscribe({
      next: ({ teams, fields }) => {
        this.teams = teams ?? [];
        this.fields = fields ?? [];
        this.selectedTeamId = this.teams[0]?.teamId ?? "";
        this.loading = false;
        this.loadTrainings();
      },
      error: () => {
        this.loading = false;
        this.error = "Training workspace could not be initialized.";
      },
    });
  }

  get selectedTeam(): ManagerTeamWorkspace | undefined {
    return this.teams.find((team) => team.teamId === this.selectedTeamId);
  }

  get fieldName(): (id: string) => string {
    return (id) => {
      const field = this.fields.find((item) => item.id === id);
      return field?.city ? `Training field in ${field.city}` : "Registered training field";
    };
  }

  loadTrainings(): void {
    if (!this.selectedTeamId) {
      this.trainings = [];
      return;
    }
    this.loading = true;
    this.api.trainings(this.selectedTeamId).subscribe({
      next: (response: any) => {
        this.trainings = Array.isArray(response) ? response : (response?.content ?? []);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = "Training sessions could not be loaded.";
      },
    });
  }
}
