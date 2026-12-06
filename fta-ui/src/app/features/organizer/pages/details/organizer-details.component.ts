import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { ActivatedRoute } from "@angular/router";
import { RevealDirective } from "../../../team/shared/reveal.directive";
import { OrganizerDialogComponent } from "../../shared/organizer-dialog.component";
import { OrganizerProfile } from "../../models/organizer.models";
import { OrganizerWorkspaceApi } from "../../core/organizer-workspace.api";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";

@Component({
  selector: "app-organizer-details",
  standalone: true,
  imports: [FormsModule, RevealDirective, OrganizerDialogComponent],
  templateUrl: "./organizer-details.component.html",
  styleUrl: "./organizer-details.component.css",
})
export class OrganizerDetailsComponent implements OnInit {
  private readonly api = inject(OrganizerWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);

  loading = false;
  saving = false;
  error = "";
  dialogOpen = false;
  profile: OrganizerProfile = {
    id: "",
    name: "",
    organization: "",
    email: "",
    phone: "",
    location: "Not provided by Organizer service",
    website: "",
    founded: 0,
    status: "Active",
  };
  draft: OrganizerProfile = { ...this.profile };

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const organizerId = this.actorIdentity.resolve("organizer", params.get("organizerId"));
      if (!organizerId) {
        this.error = "No organizer identity is configured. Set organizerId in the actor configuration or pass it in the URL.";
        return;
      }
      this.load(organizerId);
    });
  }

  private load(organizerId: string): void {
    this.loading = true;
    this.error = "";
    this.api.details(organizerId).subscribe({
      next: (organizer) => {
        this.profile = {
          ...this.profile,
          id: organizer.id,
          name: organizer.name,
          organization: organizer.name,
        };
        this.draft = { ...this.profile };
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = "Organizer details could not be loaded from GET /organizer/{id}.";
      },
    });
  }

  edit(): void {
    this.draft = { ...this.profile };
    this.dialogOpen = true;
  }

  save(): void {
    if (!this.profile.id || !this.draft.name.trim() || this.saving) return;
    this.saving = true;
    this.api.updateDetails(this.profile.id, { name: this.draft.name.trim() }).subscribe({
      next: () => {
        this.profile = { ...this.profile, name: this.draft.name.trim(), organization: this.draft.name.trim() };
        this.saving = false;
        this.dialogOpen = false;
      },
      error: () => {
        this.saving = false;
        this.error = "Organizer name could not be updated. Check the Organizer service response.";
      },
    });
  }
}
