import { Component, OnInit, inject } from "@angular/core";
import { forkJoin } from "rxjs";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../shared/services/actor-identity.service";
import { BuilderWorkspaceApi, BuilderDetailsResponse } from "../core/builder-workspace.api";

@Component({
  selector: "app-builder-details-page",
  standalone: true,
  templateUrl: "./details-page.html",
  styleUrl: "./details-page.css",
})
export class DetailsPage implements OnInit {
  private readonly api = inject(BuilderWorkspaceApi);
  private readonly route = inject(ActivatedRoute);
  private readonly actorIdentity = inject(ActorIdentityService);
  loading = false;
  error = "";
  profile = {
    id: 0,
    name: "",
    company: "",
    price: 0,
    expertise: "",
    email: "",
    phone: "",
    region: "",
    years: 0,
    certification: "",
    status: "Loading",
  };
  metrics = [
    { label: "Managed venues", value: "0", note: "Stadiums and fields", icon: "bi-building" },
    { label: "Active projects", value: "0", note: "Linked facilities", icon: "bi-kanban" },
    { label: "Inspections due", value: "—", note: "Check operations", icon: "bi-clipboard-check" },
    { label: "Compliance", value: "—", note: "Verify operations", icon: "bi-shield-check" },
  ];
  stadiumNames: string[] = [];
  fieldNames: string[] = [];

  ngOnInit(): void {
    this.route.queryParamMap.subscribe((params) => {
      const id = Number(this.actorIdentity.resolve("builder", params.get("builderId")));
      if (!Number.isInteger(id) || id <= 0) {
        this.error = "Open this page from your builder workspace to view your profile and assigned facilities.";
        return;
      }
      this.load(id);
    });
  }

  private load(id: number): void {
    this.loading = true;
    this.error = "";
    forkJoin({ details: this.api.details(id), stadiums: this.api.linkedStadiums(id), fields: this.api.linkedFields(id) }).subscribe({
      next: ({ details, stadiums, fields }) => {
        this.profile = {
          id: details.id,
          name: details.name,
          company: details.name,
          price: Number(details.price),
          expertise: details.expertise,
          email: "",
          phone: "",
          region: details.nationality,
          years: new Date().getFullYear() - details.yearEstablished,
          certification: "Not provided",
          status: "Registered provider",
        };
        this.stadiumNames = [];
        this.fieldNames = [];
        const linkedFacilities = stadiums.length + fields.length;
        this.metrics[0].value = String(linkedFacilities);
        this.metrics[1].value = String(linkedFacilities);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.error = "Builder details could not be loaded from the Builder service.";
      },
    });
  }
}
