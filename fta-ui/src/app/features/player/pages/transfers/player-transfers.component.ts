import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { ActivatedRoute } from "@angular/router";
import { ActorIdentityService } from "../../../../shared/services/actor-identity.service";
import { PlayerTransfer, PlayerWorkspaceApi } from "../../core/player-workspace.api";
@Component({selector:"app-player-transfers",standalone:true,imports:[CommonModule],templateUrl:"./player-transfers.component.html",styleUrl:"./player-transfers.component.css"})
export class PlayerTransfersComponent implements OnInit {
 private readonly api=inject(PlayerWorkspaceApi);private readonly route=inject(ActivatedRoute);private readonly identity=inject(ActorIdentityService);
 playerId="";transfers:PlayerTransfer[]=[];loading=true;error="";busyId="";
 ngOnInit():void{this.route.queryParamMap.subscribe(p=>{this.playerId=this.identity.resolve("player",p.get("playerId"));this.load();});}
 private load():void{this.loading=true;this.error="";this.api.transfers(this.playerId).subscribe({next:r=>{this.transfers=r??[];this.loading=false;},error:()=>{this.loading=false;this.error="Your transfer history could not be loaded.";}});}
 canDecide(t:PlayerTransfer):boolean{return["OPENED","PROPOSED","NEGOTIATING"].includes(t.status);}
 decide(t:PlayerTransfer,accepted:boolean):void{if(this.busyId)return;this.busyId=t.id;this.error="";this.api.decideTransfer(t.id,this.playerId,accepted).subscribe({next:()=>{this.busyId="";this.load();},error:()=>{this.busyId="";this.error=accepted?"This offer cannot be accepted yet. The club must provide valid contract terms.":"The offer could not be refused. It may no longer be awaiting your decision.";}});}
 cancel(t:PlayerTransfer):void{if(this.busyId)return;this.busyId=t.id;this.api.cancelTransfer(t.id,this.playerId).subscribe({next:()=>{this.busyId="";this.load();},error:()=>{this.busyId="";this.error="This offer can no longer be withdrawn.";}});}
 label(v:string):string{return(v??"").replace(/_/g," ").toLowerCase().replace(/\b\w/g,c=>c.toUpperCase());}
}