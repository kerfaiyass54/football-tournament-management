import { HttpBackend, HttpClient, HttpHeaders, HttpParams } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { firstValueFrom } from "rxjs";

interface TokenResponse {
  access_token: string;
  refresh_token: string;
  id_token?: string;
  expires_in: number;
}

interface TokenClaims {
  exp?: number;
  preferred_username?: string;
  realm_access?: { roles?: string[] };
}

@Injectable({ providedIn: "root" })
export class AuthService {
  private readonly http = new HttpClient(inject(HttpBackend));
  private readonly baseUrl = "http://localhost:7080";
  private readonly realm = "football-app";
  private readonly clientId = "fta-ui";
  private readonly redirectUri = `${window.location.origin}/`;
  private readonly issuer = `${this.baseUrl}/realms/${this.realm}`;

  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private idToken: string | null = null;
  private expiresAt = 0;
  private claims: TokenClaims | null = null;
  errorMessage: string | null = null;

  get username(): string {
    return this.claims?.preferred_username ?? "Account";
  }

  isAuthenticated(): boolean {
    return !!this.accessToken && this.expiresAt > Date.now() / 1000;
  }

  async initialize(): Promise<void> {
    const params = new URLSearchParams(window.location.search);
    const error = params.get("error");
    const code = params.get("code");
    if (error) {
      this.errorMessage = params.get("error_description") ?? error;
      this.cleanCallbackUrl();
      return;
    }
    if (!code) return;

    const expectedState = sessionStorage.getItem("fta.oidc.state");
    const returnedState = params.get("state");
    const verifier = sessionStorage.getItem("fta.oidc.verifier");
    sessionStorage.removeItem("fta.oidc.state");
    sessionStorage.removeItem("fta.oidc.verifier");
    if (!expectedState || expectedState !== returnedState || !verifier) {
      this.errorMessage = "The sign-in response could not be verified. Please try again.";
      this.cleanCallbackUrl();
      return;
    }

    try {
      const body = new HttpParams()
        .set("grant_type", "authorization_code")
        .set("client_id", this.clientId)
        .set("code", code)
        .set("redirect_uri", this.redirectUri)
        .set("code_verifier", verifier);
      const token = await firstValueFrom(this.http.post<TokenResponse>(
        `${this.issuer}/protocol/openid-connect/token`,
        body,
        { headers: new HttpHeaders({ "Content-Type": "application/x-www-form-urlencoded" }) },
      ));
      this.setTokens(token);
      const returnUrl = sessionStorage.getItem("fta.return-url") || "/admin";
      sessionStorage.removeItem("fta.return-url");
      window.history.replaceState({}, document.title, returnUrl);
    } catch {
      this.errorMessage = "Sign-in could not be completed. Check Keycloak and try again.";
      this.cleanCallbackUrl();
    }
  }

  setReturnUrl(url: string): void {
    sessionStorage.setItem("fta.return-url", url.startsWith("/") && url !== "/login" ? url : "/admin");
  }

  async login(): Promise<void> {
    const verifier = this.randomString(64);
    const state = this.randomString(32);
    sessionStorage.setItem("fta.oidc.verifier", verifier);
    sessionStorage.setItem("fta.oidc.state", state);
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
    const challenge = this.base64Url(digest);
    const query = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      response_type: "code",
      scope: "openid profile email",
      code_challenge_method: "S256",
      code_challenge: challenge,
      state,
    });
    window.location.assign(`${this.issuer}/protocol/openid-connect/auth?${query.toString()}`);
  }

  async getValidAccessToken(): Promise<string | null> {
    if (!this.accessToken) return null;
    if (this.expiresAt > Date.now() / 1000 + 30) return this.accessToken;
    if (!this.refreshToken) {
      this.clearTokens();
      return null;
    }
    try {
      const body = new HttpParams()
        .set("grant_type", "refresh_token")
        .set("client_id", this.clientId)
        .set("refresh_token", this.refreshToken);
      const token = await firstValueFrom(this.http.post<TokenResponse>(
        `${this.issuer}/protocol/openid-connect/token`,
        body,
        { headers: new HttpHeaders({ "Content-Type": "application/x-www-form-urlencoded" }) },
      ));
      this.setTokens(token);
      return this.accessToken;
    } catch {
      this.clearTokens();
      return null;
    }
  }

  landingPath(): string {
    if (this.hasAnyRole(["ADMIN"])) return "/admin";
    if (this.hasAnyRole(["ORGANIZER"])) return "/organizer";
    if (this.hasAnyRole(["REFEREE"])) return "/referee";
    if (this.hasAnyRole(["BUILDER"])) return "/builder";
    if (this.hasAnyRole(["SUPPORTER"])) return "/supporter";
    if (this.hasAnyRole(["MANAGER"])) return "/manager";
    if (this.hasAnyRole(["PLAYER"])) return "/player";
    return "/team";
  }

  hasAnyRole(roles: string[]): boolean {
    if (!this.claims?.realm_access?.roles) return false;
    return roles.some(role => this.claims?.realm_access?.roles?.includes(role));
  }

  logout(): void {
    const params = new URLSearchParams({
      client_id: this.clientId,
      post_logout_redirect_uri: `${window.location.origin}/login`,
    });
    if (this.idToken) params.set("id_token_hint", this.idToken);
    this.clearTokens();
    window.location.assign(`${this.issuer}/protocol/openid-connect/logout?${params.toString()}`);
  }

  private setTokens(token: TokenResponse): void {
    this.accessToken = token.access_token;
    this.refreshToken = token.refresh_token;
    this.idToken = token.id_token ?? null;
    this.expiresAt = Date.now() / 1000 + token.expires_in;
    this.claims = this.decodeClaims(token.access_token);
    this.errorMessage = null;
  }

  private decodeClaims(token: string): TokenClaims | null {
    try {
      const payload = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
      return JSON.parse(atob(payload)) as TokenClaims;
    } catch {
      return null;
    }
  }

  private clearTokens(): void {
    this.accessToken = null;
    this.refreshToken = null;
    this.idToken = null;
    this.expiresAt = 0;
    this.claims = null;
  }

  private cleanCallbackUrl(): void {
    window.history.replaceState({}, document.title, window.location.pathname);
  }

  private randomString(length: number): string {
    const bytes = crypto.getRandomValues(new Uint8Array(length));
    return this.base64Url(bytes.buffer);
  }

  private base64Url(buffer: ArrayBuffer): string {
    const bytes = new Uint8Array(buffer);
    let binary = "";
    bytes.forEach(byte => binary += String.fromCharCode(byte));
    return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
  }
}