import { CommonModule } from "@angular/common";
import { HttpClient, HttpParams } from "@angular/common/http";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { API_CONFIG } from "../../../shared/config/api.config";

interface UserAccount {
  id: number;
  keycloakId: string;
  username: string;
  email: string;
  firstName?: string | null;
  lastName?: string | null;
  actorType?: string | null;
  actorReferenceId?: string | null;
  enabled: boolean;
  emailVerified: boolean;
  roles: string;
  createdAt: string;
}

interface UserForm {
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  temporaryPassword: string;
  actorType: string;
  actorReferenceId: string;
  roles: string[];
}

@Component({
  selector: "app-users-manage",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./users-manage.html",
  styleUrl: "./users-manage.css",
})
export class UsersManage implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly usersUrl = API_CONFIG.services.identity;

  readonly roleOptions = ["ADMIN", "ORGANIZER", "TEAM", "PLAYER", "MANAGER", "REFEREE", "SUPPORTER", "BUILDER"];
  readonly actorOptions = ["ADMIN", "ORGANIZER", "TEAM", "PLAYER", "MANAGER", "REFEREE", "SUPPORTER", "BUILDER"];
  users: UserAccount[] = [];
  loading = true;
  saving = false;
  showForm = false;
  editingKeycloakId: string | null = null;
  searchTerm = "";
  error = "";
  notice = "";
  form: UserForm = this.emptyForm();

  ngOnInit(): void {
    this.load();
  }

  get filteredUsers(): UserAccount[] {
    const term = this.searchTerm.trim().toLowerCase();
    if (!term) return this.users;
    return this.users.filter(user =>
      [user.username, user.email, user.firstName, user.lastName, user.actorType]
        .some(value => (value ?? "").toLowerCase().includes(term)));
  }

  get activeCount(): number {
    return this.users.filter(user => user.enabled).length;
  }

  get disabledCount(): number {
    return this.users.length - this.activeCount;
  }

  load(): void {
    this.loading = true;
    this.error = "";
    this.http.get<UserAccount[]>(this.usersUrl).subscribe({
      next: users => {
        this.users = [...users].sort((a, b) => a.username.localeCompare(b.username));
        this.loading = false;
      },
      error: () => {
        this.error = "Unable to load Keycloak accounts. Check the user-management service and gateway.";
        this.loading = false;
      },
    });
  }

  openCreate(): void {
    this.editingKeycloakId = null;
    this.form = this.emptyForm();
    this.showForm = true;
    this.error = "";
    this.notice = "";
  }

  edit(user: UserAccount): void {
    this.editingKeycloakId = user.keycloakId;
    this.form = {
      username: user.username,
      email: user.email,
      firstName: user.firstName ?? "",
      lastName: user.lastName ?? "",
      temporaryPassword: "",
      actorType: user.actorType ?? "PLAYER",
      actorReferenceId: user.actorReferenceId ?? "",
      roles: this.rolesFor(user),
    };
    this.showForm = true;
    this.error = "";
    this.notice = "";
  }

  cancelForm(): void {
    this.showForm = false;
    this.editingKeycloakId = null;
    this.form = this.emptyForm();
  }

  save(): void {
    if (this.saving) return;
    this.error = "";
    this.notice = "";
    this.saving = true;
    const { temporaryPassword, roles, ...profile } = this.form;
    if (this.editingKeycloakId) {
      this.http.put<UserAccount>(`${this.usersUrl}/${encodeURIComponent(this.editingKeycloakId)}`, profile).subscribe({
        next: () => this.http.put<UserAccount>(
          `${this.usersUrl}/${encodeURIComponent(this.editingKeycloakId!)}/roles`, { roles },
        ).subscribe({
          next: () => this.finishSave("Account details and roles updated."),
          error: () => this.finishSave("Account details were updated, but role synchronization failed.", true),
        }),
        error: () => this.finishSave("Account update failed. Check username and email uniqueness.", true),
      });
      return;
    }
    this.http.post<UserAccount>(this.usersUrl, { ...profile, temporaryPassword, roles }).subscribe({
      next: () => this.finishSave("Account created in Keycloak and queued for actor-service synchronization."),
      error: () => this.finishSave("Account creation failed. Check the role names and temporary password.", true),
    });
  }

  toggle(user: UserAccount): void {
    this.error = "";
    this.notice = "";
    const nextEnabled = !user.enabled;
    const params = new HttpParams().set("value", String(nextEnabled));
    this.http.patch<UserAccount>(
      `${this.usersUrl}/${encodeURIComponent(user.keycloakId)}/enabled`, null, { params },
    ).subscribe({
      next: updated => {
        this.replaceUser(updated);
        this.notice = nextEnabled ? "Account enabled." : "Account disabled.";
      },
      error: () => this.error = "The account status could not be changed.",
    });
  }

  updateRoles(user: UserAccount, roles: string[]): void {
    this.http.put<UserAccount>(
      `${this.usersUrl}/${encodeURIComponent(user.keycloakId)}/roles`, { roles },
    ).subscribe({
      next: updated => {
        this.replaceUser(updated);
        this.notice = `Roles updated for ${user.username}.`;
      },
      error: () => this.error = `Roles could not be updated for ${user.username}.`,
    });
  }

  remove(user: UserAccount): void {
    if (!window.confirm(`Delete the account for ${user.username}? This also removes the Keycloak identity.`)) return;
    this.http.delete<void>(`${this.usersUrl}/${encodeURIComponent(user.keycloakId)}`).subscribe({
      next: () => {
        this.users = this.users.filter(item => item.keycloakId !== user.keycloakId);
        this.notice = "Account deleted and a synchronization event queued.";
      },
      error: () => this.error = "The account could not be deleted.",
    });
  }

  rolesFor(user: UserAccount): string[] {
    try {
      const parsed = JSON.parse(user.roles || "[]");
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  displayName(user: UserAccount): string {
    return [user.firstName, user.lastName].filter(Boolean).join(" ") || user.username;
  }

  private finishSave(message: string, failed = false): void {
    this.saving = false;
    if (failed) {
      this.error = message;
      return;
    }
    this.notice = message;
    this.cancelForm();
    this.load();
  }

  private replaceUser(updated: UserAccount): void {
    this.users = this.users.map(user => user.keycloakId === updated.keycloakId ? updated : user);
  }

  private emptyForm(): UserForm {
    return {
      username: "", email: "", firstName: "", lastName: "", temporaryPassword: "",
      actorType: "PLAYER", actorReferenceId: "", roles: ["PLAYER"],
    };
  }
}
