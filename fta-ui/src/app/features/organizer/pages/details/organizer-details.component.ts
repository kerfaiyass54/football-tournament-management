import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { RevealDirective } from "../../../team/shared/reveal.directive";
import { OrganizerDialogComponent } from "../../shared/organizer-dialog.component";
import { OrganizerProfile } from "../../models/organizer.models";
@Component({
  selector: "app-organizer-details",
  standalone: true,
  imports: [FormsModule, RevealDirective, OrganizerDialogComponent],
  templateUrl: "./organizer-details.component.html",
  styleUrl: "./organizer-details.component.css",
})
export class OrganizerDetailsComponent {
  profile: OrganizerProfile = {
    id: "ORG-001",
    name: "Alexandra Morgan",
    organization: "Continental Football Association",
    email: "operations@continentalfa.org",
    phone: "+49 711 555 0180",
    location: "Stuttgart, Germany",
    website: "www.continentalfa.org",
    founded: 1998,
    status: "Active",
  };
  draft: OrganizerProfile = { ...this.profile };
  dialogOpen = false;
  edit(): void {
    this.draft = { ...this.profile };
    this.dialogOpen = true;
  }
  save(): void {
    this.profile = { ...this.draft };
    this.dialogOpen = false;
  }
}
