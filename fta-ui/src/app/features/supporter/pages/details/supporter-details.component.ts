import { CommonModule } from "@angular/common";
import { FormsModule } from "@angular/forms";
import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { SupporterProfile } from "../../shared/supporter.models";
import { SupporterWorkspaceApi } from "../../core/supporter-workspace.api";

@Component({
  selector: "app-supporter-details",
  standalone: true,
  template: `
    <section class="supporter-heading">
      <div>
        <div class="supporter-eyebrow">SUPPORTER SPACE / 01</div>
        <h1>My supporter profile<span>.</span></h1>
        <p class="supporter-subtitle">Your supporter record and matchday location.</p>
      </div>
      <span class="supporter-pill">{{ loading ? "LOADING" : "SUPPORTER PROFILE" }}</span>
    </section>
    @if (error) { <section class="supporter-card"><p class="supporter-muted">{{ error }}</p></section> }
    <section class="supporter-card">
      <div class="d-flex align-items-center gap-3 flex-wrap">
        <div class="supporter-profile-mark">{{ initials }}</div>
        <div class="flex-grow-1">
          <div class="supporter-eyebrow">SUPPORTER RECORD</div>
          <h2 class="m-0 fw-bold">{{ profile.name }}</h2>
          <p class="supporter-muted mb-0 mt-1">{{ profile.nationality }} · {{ profile.homeCity }}</p>
        </div>
        <button class="supporter-btn secondary" (click)="editing = !editing">Change location</button>
      </div>
      @if (editing) {
        <div class="row g-3 mt-3">
          <div class="col-md-8">
            <label class="supporter-label">Preferred location</label>
            <select class="form-select" [(ngModel)]="selectedLocationId">
              @for (location of locations; track location.id) {
                <option [value]="location.id">{{ location.city }} — {{ location.street }} {{ location.number }}</option>
              }
            </select>
          </div>
          <div class="col-md-4 d-flex align-items-end">
            <button class="supporter-btn primary" [disabled]="saving || !selectedLocationId" (click)="saveLocation()">
              {{ saving ? "Saving…" : "Save location" }}
            </button>
          </div>
        </div>
      }
    </section>
    <section class="supporter-stats">
      
      <article class="supporter-stat"><small>AGE</small><strong>{{ ageLabel }}</strong><em>Registered age</em></article>
      <article class="supporter-stat"><small>HOME CITY</small><strong>{{ profile.homeCity }}</strong><em>Matchday location</em></article>
      <article class="supporter-stat"><small>COUNTRY / NATIONALITY</small><strong>{{ profile.nationality }}</strong><em>Profile information</em></article>
    </section>
    <section class="supporter-card mt-4">
      <div class="supporter-card-head"><div><h3>My matchday location</h3><p>Location associated with your supporter record</p></div></div>
      <div class="supporter-map">
        <div class="supporter-map-grid"></div><div class="supporter-map-pin"><i class="bi bi-geo-alt-fill"></i></div>
        <div class="supporter-map-label"><b>{{ profile.homeCity }}</b><small>{{ venueAddress }}</small></div>
      </div>
    </section>
  `,
  styleUrl: "./supporter-details.component.css",
  styles: [
    ".supporter-profile-mark{width:76px;height:76px;border-radius:20px;background:linear-gradient(145deg,#c9f36a,#7f9e3b);display:grid;place-items:center;color:#14200d;font-size:25px;font-weight:900}.supporter-map{height:170px;border-radius:13px;background:linear-gradient(135deg,#203b36,#192e36 55%,#263d34);position:relative;overflow:hidden;display:grid;place-items:center}.supporter-map-grid{position:absolute;inset:0;background-image:linear-gradient(rgba(196,235,152,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(196,235,152,.08) 1px,transparent 1px);background-size:28px 28px;transform:rotate(-8deg) scale(1.2)}.supporter-map-pin{z-index:1;width:42px;height:42px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#c9f36a;color:#15200f;display:grid;place-items:center}.supporter-map-pin i{transform:rotate(45deg)}.supporter-map-label{position:absolute;bottom:12px;left:14px;background:#111b24dd;padding:7px 10px;border-radius:8px}.supporter-map-label small{display:block;color:#aab7bf}",
  ],
  imports: [CommonModule, FormsModule],
})
export class SupporterDetailsComponent implements OnInit {
  private readonly api = inject(SupporterWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);
  private readonly actorIdentity = inject(ActorIdentityService);
  loading = false;
  saving = false;
  editing = false;
  error = "";
  selectedLocationId = "";
  locations: { id: string; city: string; street: string; number: number }[] = [];
  venueAddress = "Location not assigned";
  profile: SupporterProfile = {
    id: "", name: "", email: "", phone: "", nationality: "",
    favoriteTeam: "Not selected", memberSince: "Not provided",
    homeCity: "Not assigned", homeVenue: "Not assigned",
  };
  get initials(): string {
    return this.profile.name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  }
  get ageLabel(): string { return this.age ? String(this.age) : "—"; }
  private age = 0;

  ngOnInit(): void {
    this.api.locations().subscribe({ next: (items) => this.locations = items ?? [], error: () => this.error = "Locations could not be loaded." });
    this.route.queryParamMap.subscribe((params) => {
      const id = this.actorIdentity.resolve("supporter", this.actorIdentity.resolve("supporter", params.get("supporterId")));
      if (!id) { this.error = "Open this page from your supporter profile to view and update your details."; return; }
      this.load(id);
    });
  }
  private load(id: string): void {
    this.loading = true;
    this.api.details(id).subscribe({
      next: (details) => {
        this.profile = { ...this.profile, id: details.id, name: details.name, nationality: details.nationality, homeCity: details.locationName, homeVenue: details.locationName };
        this.age = details.age ?? 0;
        this.venueAddress = [details.locationStreet, details.locationNumber, details.continent].filter(Boolean).join(", ") || "Address not provided";
        this.selectedLocationId = details.locationId ?? "";
        this.loading = false;
      },
      error: () => { this.loading = false; this.error = "Supporter profile could not be loaded."; },
    });
  }
  saveLocation(): void {
    if (!this.profile.id || !this.selectedLocationId || this.saving) return;
    this.saving = true;
    this.api.updateLocation(this.profile.id, this.selectedLocationId).subscribe({
      next: (details) => {
        this.profile = { ...this.profile, homeCity: details.locationName, homeVenue: details.locationName };
        this.venueAddress = details.locationStreet || "Address not provided";
        this.saving = false;
        this.editing = false;
      },
      error: () => { this.saving = false; this.error = "Location update failed."; },
    });
  }
}
