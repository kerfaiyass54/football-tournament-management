import { CanActivateFn, Router } from "@angular/router";
import { inject } from "@angular/core";
import { AuthService } from "./auth.service";

export const authGuard: CanActivateFn = route => {
  const auth = inject(AuthService);
  const router = inject(Router);
  if (!auth.isAuthenticated()) {
    auth.setReturnUrl(router.url);
    return router.createUrlTree(["/login"]);
  }
  const roles = (route.data["roles"] as string[] | undefined) ?? [];
  return roles.length === 0 || auth.hasAnyRole(roles)
    ? true
    : router.createUrlTree(["/login"]);
};