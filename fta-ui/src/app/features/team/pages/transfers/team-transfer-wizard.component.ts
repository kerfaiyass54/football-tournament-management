import { CommonModule } from "@angular/common";
import {
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  inject,
} from "@angular/core";
import { FormsModule } from "@angular/forms";
import { catchError, forkJoin, of } from "rxjs";
import { TeamTransferService } from "../../core/team-transfer.service";
import {
  PlayerCandidate,
  TransferTerms,
} from "../../core/team-transfer.models";

@Component({
  selector: "app-team-transfer-wizard",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./team-transfer-wizard.component.html",
  styleUrl: "./team-transfer-wizard.component.css",
})
export class TeamTransferWizardComponent implements OnInit {
  @Input({ required: true }) teamId = "";
  @Output() cancelled = new EventEmitter<void>();
  @Output() submitted = new EventEmitter<void>();

  private readonly transferService = inject(TeamTransferService);
  step = 1;
  search = "";
  candidates: PlayerCandidate[] = [];
  selectedPlayers: PlayerCandidate[] = [];
  terms: Record<string, TransferTerms> = {};
  loadingSearch = false;
  submitting = false;
  confirmOpen = false;
  error = "";
  successMessage = "";

  ngOnInit(): void {
    this.searchPlayers();
  }

  searchPlayers(): void {
    if (!this.teamId) return;
    this.loadingSearch = true;
    this.error = "";
    this.transferService
      .searchPlayers(this.teamId, this.search.trim())
      .subscribe({
        next: (page) => {
          this.candidates = page.content ?? [];
          this.loadingSearch = false;
        },
        error: () => {
          this.loadingSearch = false;
          this.error =
            "Player search is unavailable. Check the Player service connection.";
        },
      });
  }

  initials(name: string): string {
    return name
      .split(" ")
      .filter(Boolean)
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  }

  isSelected(playerId: string): boolean {
    return this.selectedPlayers.some((player) => player.id === playerId);
  }

  togglePlayer(player: PlayerCandidate): void {
    if (this.isSelected(player.id)) {
      this.selectedPlayers = this.selectedPlayers.filter(
        (item) => item.id !== player.id,
      );
      delete this.terms[player.id];
      return;
    }
    this.selectedPlayers = [...this.selectedPlayers, player];
    this.terms[player.id] = {
      transferDate: new Date().toISOString().slice(0, 10),
      transferFee: 0,
      currency: "EUR",
      contractId: "",
    };
  }

  updateTerm(
    playerId: string,
    key: keyof TransferTerms,
    value: string | number,
  ): void {
    const current = this.terms[playerId];
    if (!current) return;
    this.terms[playerId] = { ...current, [key]: value };
  }

  nextStep(): void {
    if (this.step === 1 && !this.selectedPlayers.length) {
      this.error = "Select at least one player to continue.";
      return;
    }
    if (
      this.step === 2 &&
      this.selectedPlayers.some(
        (player) =>
          !this.terms[player.id]?.transferDate ||
          this.terms[player.id]?.transferFee < 0 ||
          !this.terms[player.id]?.currency.trim(),
      )
    ) {
      this.error = "Complete valid transfer terms for every selected player.";
      return;
    }
    this.error = "";
    this.step = Math.min(3, this.step + 1);
  }

  previousStep(): void {
    this.error = "";
    this.step = Math.max(1, this.step - 1);
  }

  confirm(): void {
    this.confirmOpen = true;
  }

  submitTransfers(): void {
    if (this.submitting) return;
    this.submitting = true;
    this.error = "";
    const requests = this.selectedPlayers.map((player) =>
      this.transferService
        .createTransfer(this.teamId, player.id, this.terms[player.id])
        .pipe(catchError(() => of(null))),
    );
    forkJoin(requests).subscribe({
      next: (results) => {
        const successfulIds = new Set(
          results.flatMap((result, index) =>
            result ? [this.selectedPlayers[index].id] : [],
          ),
        );
        const created = successfulIds.size;
        const failed = this.selectedPlayers.filter(
          (player) => !successfulIds.has(player.id),
        );
        this.submitting = false;
        this.confirmOpen = false;
        for (const playerId of successfulIds) delete this.terms[playerId];
        this.selectedPlayers = failed;
        if (failed.length) {
          this.step = 1;
          this.searchPlayers();
          this.error = `${created} offer(s) were created. ${failed.length} failed; review the remaining players and retry.`;
        } else {
          this.successMessage = `${created} transfer offer${created === 1 ? "" : "s"} sent to players.`;
          this.submitted.emit();
        }
      },
      error: () => {
        this.submitting = false;
        this.confirmOpen = false;
        this.error = "The transfer offers could not be submitted.";
      },
    });
  }
}
