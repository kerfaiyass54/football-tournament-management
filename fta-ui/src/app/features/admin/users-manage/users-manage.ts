import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { AdminUser, AdminWorkspaceApi } from "../core/admin-workspace.api";
import { forkJoin } from "rxjs";

@Component({
  selector: "app-users-manage",
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: "./users-manage.html",
  styleUrl: "./users-manage.css",
})
export class UsersManage implements OnInit {
  private readonly api = inject(AdminWorkspaceApi);
  users: AdminUser[] = [];
  loading = false;
  error = "";
  search = "";
  page = 0;
  size = 25;
  totalUsers = 0;
  get totalPages(): number { return Math.max(1, Math.ceil(this.totalUsers / this.size)); }
  showCreate = false;
  saving = false;
  roleDrafts: Record<string, string> = {};
  draft = { username: "", email: "", firstName: "", lastName: "", password: "", roles: "PLAYER", enabled: true };

  ngOnInit(): void { this.load(); }
  load(): void {
    this.loading = true; this.error = "";
    forkJoin({ users: this.api.users(this.page, this.size, this.search), total: this.api.userCount() }).subscribe({
      next: ({ users, total }) => {
        this.users = users ?? []; this.totalUsers = total ?? 0;
        for (const user of this.users) this.roleDrafts[user.id] ??= "";
        this.loading = false;
      },
      error: () => { this.error = "Users could not be loaded. Check Admin service and Keycloak service-account configuration."; this.loading = false; },
    });
  }

  searchUsers(): void { this.page = 0; this.load(); }
  previousPage(): void { if (this.page > 0) { this.page--; this.load(); } }
  nextPage(): void { if (this.page + 1 < this.totalPages) { this.page++; this.load(); } }

  create(): void {
    if (this.saving) return;
    this.saving = true;
    this.api.createUser(this.draft).subscribe({
      next: (created) => {
        const roles = this.draft.roles.split(",").map((role) => role.trim()).filter(Boolean);
        const finish = () => { this.saving = false; this.showCreate = false; this.draft = { username: "", email: "", firstName: "", lastName: "", password: "", roles: "PLAYER", enabled: true }; this.load(); };
        if (created?.id && roles.length) this.api.setRoles(created.id, roles).subscribe({ next: finish, error: () => { this.saving = false; this.error = "Account created, but role assignment failed."; } });
        else finish();
      },
      error: () => { this.saving = false; this.error = "User creation failed. Check username, email and password requirements."; },
    });
  }
  toggle(user: AdminUser): void {
    this.api.setEnabled(user.id, !user.enabled).subscribe({
      next: (updated) => this.users = this.users.map((item) => item.id === user.id ? updated : item),
      error: () => this.error = "Could not update user status.",
    });
  }
  saveRoles(user: AdminUser): void {
    const roles = (this.roleDrafts[user.id] ?? "").split(",").map((role) => role.trim()).filter(Boolean);
    if (!roles.length) { this.error = "Enter at least one realm role."; return; }
    this.api.setRoles(user.id, roles).subscribe({ next: () => this.error = "", error: () => this.error = "Role assignment failed. Check the role names and admin permissions." });
  }
  remove(user: AdminUser): void {
    if (!confirm(`Delete account ${user.username}?`)) return;
    this.api.deleteUser(user.id).subscribe({ next: () => { this.totalUsers = Math.max(0, this.totalUsers - 1); this.load(); }, error: () => this.error = "Could not delete user." });
  }
}
