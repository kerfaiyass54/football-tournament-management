import { Component } from "@angular/core";
import { SupporterProfile } from "../../shared/supporter.models";

@Component({
  selector: "app-supporter-details",
  standalone: true,
  template: `
    <section class="supporter-heading">
      <div>
        <div class="supporter-eyebrow">SUPPORTER SPACE / 01</div>
        <h1>My supporter profile<span>.</span></h1>
        <p class="supporter-subtitle">
          Your membership, preferred club and matchday home.
        </p>
      </div>
      <span class="supporter-pill">ACTIVE MEMBER</span>
    </section>
    <section class="supporter-card">
      <div class="d-flex align-items-center gap-3 flex-wrap">
        <div class="supporter-profile-mark">AK</div>
        <div class="flex-grow-1">
          <div class="supporter-eyebrow">
            MEMBER SINCE {{ profile.memberSince }}
          </div>
          <h2 class="m-0 fw-bold">{{ profile.name }}</h2>
          <p class="supporter-muted mb-0 mt-1">
            {{ profile.nationality }} · {{ profile.favoriteTeam }} supporter
          </p>
        </div>
        <button class="supporter-btn secondary" (click)="editing = !editing">
          Edit profile
        </button>
      </div>
      @if (editing) {
        <div class="row g-3 mt-3">
          <div class="col-md-6">
            <label class="supporter-label">Display name</label>
            <input
              class="form-control"
              [value]="profile.name"
              (input)="profile.name = $any($event.target).value"
            />
          </div>
          <div class="col-md-6">
            <label class="supporter-label">Home city</label>
            <input
              class="form-control"
              [value]="profile.homeCity"
              (input)="profile.homeCity = $any($event.target).value"
            />
          </div>
          <div class="col-md-6">
            <label class="supporter-label">Favorite team</label>
            <input
              class="form-control"
              [value]="profile.favoriteTeam"
              (input)="profile.favoriteTeam = $any($event.target).value"
            />
          </div>
          <div class="col-md-6">
            <label class="supporter-label">Phone</label>
            <input
              class="form-control"
              [value]="profile.phone"
              (input)="profile.phone = $any($event.target).value"
            />
          </div>
          <div class="col-12">
            <button class="supporter-btn primary" (click)="editing = false">
              Save changes
            </button>
          </div>
        </div>
      }
    </section>
    <section class="supporter-stats">
      <article class="supporter-stat">
        <small>MEMBER ID</small><strong>{{ profile.id }}</strong
        ><em>Supporter account</em>
      </article>
      <article class="supporter-stat">
        <small>MEMBERSHIP</small><strong>Active</strong><em>Season 2026/27</em>
      </article>
      <article class="supporter-stat">
        <small>HOME CITY</small><strong>{{ profile.homeCity }}</strong
        ><em>Matchday base</em>
      </article>
      <article class="supporter-stat">
        <small>FAVORITE CLUB</small><strong>{{ profile.favoriteTeam }}</strong
        ><em>Your selected team</em>
      </article>
    </section>
    <div class="supporter-grid">
      <section class="supporter-card">
        <div class="supporter-card-head">
          <div>
            <h3>Personal information</h3>
            <p>Contact and membership details</p>
          </div>
        </div>
        <div class="row g-3">
          <div class="col-sm-6">
            <small class="supporter-muted">Email</small
            ><b class="d-block mt-1">{{ profile.email }}</b>
          </div>
          <div class="col-sm-6">
            <small class="supporter-muted">Phone</small
            ><b class="d-block mt-1">{{ profile.phone }}</b>
          </div>
          <div class="col-sm-6">
            <small class="supporter-muted">Nationality</small
            ><b class="d-block mt-1">{{ profile.nationality }}</b>
          </div>
          <div class="col-sm-6">
            <small class="supporter-muted">Member since</small
            ><b class="d-block mt-1">{{ profile.memberSince }}</b>
          </div>
        </div>
      </section>
      <section class="supporter-card">
        <div class="supporter-card-head">
          <div>
            <h3>My matchday location</h3>
            <p>Your preferred home venue</p>
          </div>
          <span class="supporter-pill">HOME GROUND</span>
        </div>
        <div class="supporter-map">
          <div class="supporter-map-grid"></div>
          <div class="supporter-map-pin">
            <i class="bi bi-geo-alt-fill"></i>
          </div>
          <div class="supporter-map-label">
            <b>{{ profile.homeVenue }}</b
            ><small>{{ profile.homeCity }}</small>
          </div>
        </div>
        <div class="d-flex justify-content-between align-items-center mt-3">
          <div>
            <small class="supporter-muted d-block">Venue address</small
            ><b>{{ venueAddress }}</b>
          </div>
          <button
            class="supporter-btn secondary btn-sm"
            (click)="copied = true"
          >
            {{ copied ? "Copied" : "Copy address" }}
          </button>
        </div>
      </section>
    </div>
  `,
  styleUrl: "./supporter-details.component.css",
  styles: [
    ".supporter-profile-mark{width:76px;height:76px;border-radius:20px;background:linear-gradient(145deg,#c9f36a,#7f9e3b);display:grid;place-items:center;color:#14200d;font-size:25px;font-weight:900}.supporter-map{height:170px;border-radius:13px;background:linear-gradient(135deg,#203b36,#192e36 55%,#263d34);position:relative;overflow:hidden;display:grid;place-items:center}.supporter-map-grid{position:absolute;inset:0;background-image:linear-gradient(rgba(196,235,152,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(196,235,152,.08) 1px,transparent 1px);background-size:28px 28px;transform:rotate(-8deg) scale(1.2)}.supporter-map-pin{z-index:1;width:42px;height:42px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:#c9f36a;color:#15200f;display:grid;place-items:center}.supporter-map-pin i{transform:rotate(45deg)}.supporter-map-label{position:absolute;bottom:12px;left:14px;background:#111b24dd;padding:7px 10px;border-radius:8px}.supporter-map-label small{display:block;color:#aab7bf}",
  ],
})
export class SupporterDetailsComponent {
  editing = false;
  copied = false;
  venueAddress = "Mercedesstraße 87, 70372 Stuttgart";
  profile: SupporterProfile = {
    id: "SUP-2048",
    name: "Alex Keller",
    email: "alex.keller@example.com",
    phone: "+49 151 2345 6789",
    nationality: "German",
    favoriteTeam: "Stuttgart United",
    memberSince: "2022",
    homeCity: "Stuttgart",
    homeVenue: "Neckarstadion",
  };
}
