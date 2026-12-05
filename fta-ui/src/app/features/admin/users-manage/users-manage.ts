import { CommonModule } from "@angular/common";
import { Component, OnInit, inject } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { AdminUser, AdminWorkspaceApi } from "../core/admin-workspace.api";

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
  showCreate = false;
  saving = false;
  draft = { username: "", email: "", firstName: "", lastName: "", password: "", enabled: true };

  ngOnInit(): void { this.load(); }
  load(): void {
    this.loading = true; this.error = "";
    this.api.users(this.page, this.size, this.search).subscribe({
      next: (users) => { this.users = users ?? []; this.loading = false; },
      error: () => { this.error = "Users could not be loaded. Check Admin service and Keycloak service-account configuration."; this.loading = false; },
    });
  }
  create(): void {
    if (this.saving) return;
    this.saving = true;
    this.api.createUser(this.draft).subscribe({
      next: () => { this.saving = false; this.showCreate = false; this.draft = { username: "", email: "", firstName: "", lastName: "", password: "", enabled: true }; this.load(); },
      error: () => { this.saving = false; this.error = "User creation failed. Check username, email and password requirements."; },
    });
  }
  toggle(user: AdminUser): void {
    this.api.setEnabled(user.id, !user.enabled).subscribe({
      next: (updated) => this.users = this.users.map((item) => item.id === user.id ? updated : item),
      error: () => this.error = "Could not update user status.",
    });
  }
  remove(user: AdminUser): void {
    if (!confirm(`Delete account ${user.username}?`)) return;
    this.api.deleteUser(user.id).subscribe({ next: () => this.users = this.users.filter((item) => item.id !== user.id), error: () => this.error = "Could not delete user." });
  }
}
