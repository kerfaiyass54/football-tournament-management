import { CanActivateFn, Router } from "@angular/router";
import { inject } from "@angular/core";
import { AuthService } from "./auth.service";

export const authGuard: CanActivateFn = async route => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const token = await auth.getValidAccessToken();
  if (!token) {
    auth.setReturnUrl(router.url);
    return router.createUrlTree(["/login"]);
  }
  const roles = (route.data["roles"] as string[] | undefined) ?? [];
  return roles.length === 0 || auth.hasAnyRole(roles)
    ? true
    : router.createUrlTree(["/forbidden"]);
};