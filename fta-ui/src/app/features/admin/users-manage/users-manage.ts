import { Component } from "@angular/core";
@Component({
 selector:"app-users-manage", standalone:true,
 template: `<section class="admin-heading"><div><div class="admin-eyebrow">ADMINISTRATION / IDENTITY</div><h1>Platform users<span>.</span></h1><p class="admin-subtitle">User-account administration is not exposed by the domain microservices in this repository. It requires a dedicated Keycloak administration integration; no guessed /admin/users endpoints are called.</p></div></section><section class="admin-card"><p class="admin-muted">This screen is intentionally read-only until the Keycloak management API and service-account permissions are available.</p></section>`,
 styleUrl:"./users-manage.css"
})
export class UsersManage {}