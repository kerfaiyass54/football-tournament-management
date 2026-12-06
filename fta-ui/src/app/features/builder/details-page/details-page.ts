import { Component, OnInit, inject } from "@angular/core";
import { forkJoin } from "rxjs";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../shared/services/actor-identity.service";
import { BuilderWorkspaceApi } from "../core/builder-workspace.api";
import { Stadium } from "../core/stadium.models";

interface FieldRecord { id:string; city:string; }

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
  profile = { id:0, name:"", price:0, expertise:"", region:"", years:0, yearEstablished:0, status:"Loading" };
  metrics = [
    { label:"Linked stadiums", value:"0", note:"Assigned venue portfolio", icon:"bi-building" },
    { label:"Linked fields", value:"0", note:"Training facility network", icon:"bi-bounding-box" },
    { label:"Years active", value:"—", note:"Calculated from establishment year", icon:"bi-calendar-check" },
    { label:"Registered price", value:"—", note:"Value returned by Builder service", icon:"bi-currency-euro" },
  ];
  stadiumNames:string[]=[];
  fieldNames:string[]=[];
  ngOnInit():void {
    this.route.queryParamMap.subscribe(params=>{
      const id=Number(this.actorIdentity.resolve("builder",params.get("builderId")));
      if(!Number.isInteger(id)||id<=0){this.error="Open this page from your builder workspace to view your profile and assigned facilities.";return;}
      this.load(id);
    });
  }
  private load(id:number):void {
    this.loading=true;this.error="";
    forkJoin({
      details:this.api.details(id),
      linkedStadiums:this.api.linkedStadiums(id),
      linkedFields:this.api.linkedFields(id),
      stadiumDirectory:this.api.stadiums(0,100),
      fieldDirectory:this.api.fields()
    }).subscribe({
      next:({details,linkedStadiums,linkedFields,stadiumDirectory,fieldDirectory})=>{
        this.profile={id:details.id,name:details.name,price:Number(details.price),expertise:details.expertise,region:details.nationality,years:Math.max(0,new Date().getFullYear()-details.yearEstablished),yearEstablished:details.yearEstablished,status:"Registered provider"};
        const stadiumIds=new Set(linkedStadiums??[]), fieldIds=new Set(linkedFields??[]);
        this.stadiumNames=(stadiumDirectory.content??[]).filter((s:Stadium)=>stadiumIds.has(s.id)).map((s:Stadium)=>s.name);
        this.fieldNames=((fieldDirectory??[]) as FieldRecord[]).filter(field=>fieldIds.has(field.id)).map(field=>`Training field · ${field.city}`);
        this.metrics[0].value=String(this.stadiumNames.length);
        this.metrics[1].value=String(this.fieldNames.length);
        this.metrics[2].value=String(this.profile.years);
        this.metrics[3].value=String(details.price);
        this.loading=false;
      },
      error:()=>{this.loading=false;this.error="Builder profile or linked facility data could not be loaded.";}
    });
  }
}