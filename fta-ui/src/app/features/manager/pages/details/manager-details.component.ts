import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { ManagerWorkspaceApi } from "../../core/manager-workspace.api";
import { forkJoin } from "rxjs";
import { ManagerCareerOffersComponent } from "../career-offers/manager-career-offers.component";

@Component({
  selector: "app-manager-details",
  standalone: true,
  imports: [ManagerCareerOffersComponent],
  templateUrl: "./manager-details.component.html",
  styleUrl: "./manager-details.component.css",
})
export class ManagerDetailsComponent implements OnInit {
  private readonly api = inject(ManagerWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);
  loading = false;
  error = "";
  profile = {
    id: "",
    name: "",
    email: "",
    nationality: "",
    experienceYears: 0,
    license: "Not provided",
    currentTeam: "No team assigned",
    role: "Manager",
    joinedAt: "Not provided",
    winRate: 0,
    matchesManaged: 0,
    trophies: 0,
    status: "Unknown",
  };

  get initials(): string {
    return this.profile.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase() || "M";
  }

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const managerId = this.route.snapshot.paramMap.get("id") ??
        this.actorIdentity.resolve("manager", params.get("managerId"));
      if (!managerId) {
        this.error = "No manager identity is configured. Set managerId in the actor configuration or pass it in the URL.";
        return;
      }
      this.loading = true;
      forkJoin({ manager: this.api.details(managerId), teams: this.api.teamsForManager(managerId) }).subscribe({
        next: ({ manager, teams }) => {
          this.profile = {
            id: manager.id,
            name: manager.name,
            email: "",
            nationality: manager.nationality,
            experienceYears: manager.yearOfBirth ? Math.max(0, new Date().getFullYear() - manager.yearOfBirth) : 0,
            license: "Not provided",
            currentTeam: teams.map((team) => team.teamName).filter(Boolean).join(", ") || "No team assigned",
            role: "Manager",
            joinedAt: "Not provided",
            winRate: 0,
            matchesManaged: 0,
            trophies: 0,
            status: manager.status ?? "Unknown",
          };
          this.loading = false;
        },
        error: () => {
          this.loading = false;
          this.error = "The manager record could not be loaded from the Manager service.";
        },
      });
    });
  }
}
