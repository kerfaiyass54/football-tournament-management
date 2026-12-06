import { Component, inject } from "@angular/core";
import { Router } from "@angular/router";
import { AuthService } from "../../core/auth/auth.service";

@Component({
  selector: "app-login",
  standalone: true,
  template: `
    <main class="login-page">
      <section class="login-card">
        <div class="brand-mark">FTA</div>
        <span class="eyebrow">FOOTBALL TOURNAMENT MANAGEMENT</span>
        <h1>Welcome back.</h1>
        <p>Sign in securely with your organization account to continue to your workspace.</p>
        @if (auth.errorMessage) {
          <div class="login-error" role="alert">{{ auth.errorMessage }}</div>
        }
        <button type="button" (click)="signIn()">Continue with Keycloak <span aria-hidden="true">↗</span></button>
        <small>Protected access · OpenID Connect · PKCE</small>
      </section>
    </main>
  `,
  styles: [`
    :host { display:block; min-height:100vh; color:#f2f5ee; }
    .login-page { min-height:100vh; display:grid; place-items:center; padding:24px; background:radial-gradient(ellipse at 50% 15%,rgba(184,245,106,.13),transparent 42%),#0b1110; }
    .login-card { width:min(100%,480px); padding:clamp(28px,6vw,52px); border:1px solid rgba(221,239,222,.12); border-radius:26px; background:rgba(17,26,23,.94); box-shadow:0 28px 90px rgba(0,0,0,.38); }
    .brand-mark { width:48px;height:48px;display:grid;place-items:center;margin-bottom:32px;border-radius:15px;background:#b8f56a;color:#101610;font-weight:900;letter-spacing:-.08em; }
    .eyebrow { color:#b8f56a;font-size:.68rem;letter-spacing:.16em;font-weight:800; }
    h1 { margin:14px 0 10px;font-size:clamp(2.2rem,7vw,3.2rem);letter-spacing:-.06em; }
    p { margin:0 0 28px;color:#aab5ac;line-height:1.7; }
    button { width:100%;display:flex;justify-content:space-between;align-items:center;padding:15px 18px;border:0;border-radius:13px;background:#b8f56a;color:#101610;font-weight:800;cursor:pointer;transition:transform .2s ease,filter .2s ease; }
    button:hover { transform:translateY(-2px);filter:brightness(1.05); }
    small { display:block;margin-top:18px;color:#77857a;text-align:center; }
    .login-error { margin:0 0 18px;padding:12px 14px;border:1px solid rgba(255,120,120,.25);border-radius:10px;background:rgba(255,80,80,.08);color:#ffb5b5;font-size:.9rem; }
    @media(prefers-reduced-motion:reduce){button{transition:none}}
  `],
})
export class LoginComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  constructor() {
    void this.auth.getValidAccessToken().then(token => {
      if (token) void this.router.navigateByUrl(this.auth.landingPath());
    });
  }

  signIn(): void {
    void this.auth.login();
  }
}