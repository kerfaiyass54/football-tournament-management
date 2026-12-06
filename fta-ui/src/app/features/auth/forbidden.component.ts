import { Component } from "@angular/core";
import { RouterLink } from "@angular/router";

@Component({
  selector: "app-forbidden",
  standalone: true,
  imports: [RouterLink],
  template: `
    <main class="forbidden-page">
      <section>
        <span>403 · ACCESS RESTRICTED</span>
        <h1>This workspace isn't assigned to your account.</h1>
        <p>Ask an administrator to review your actor role, or return to your workspace.</p>
        <a routerLink="/login">Return to sign in</a>
      </section>
    </main>
  `,
  styles: [`
    .forbidden-page{min-height:100vh;display:grid;place-items:center;padding:24px;background:#0b1110;color:#f2f5ee}
    section{max-width:560px;padding:clamp(28px,6vw,52px);border:1px solid rgba(221,239,222,.12);border-radius:24px;background:#111a17}
    span{color:#b8f56a;font-size:.72rem;font-weight:800;letter-spacing:.14em}
    h1{margin:18px 0;font-size:clamp(2rem,6vw,3rem);letter-spacing:-.05em}
    p{color:#aab5ac;line-height:1.7}
    a{display:inline-block;margin-top:12px;padding:12px 18px;border-radius:12px;background:#b8f56a;color:#11170f;font-weight:800;text-decoration:none}
  `],
})
export class ForbiddenComponent {}