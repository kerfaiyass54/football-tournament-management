import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink],
  template: `
    <header class="navbar">
      <a class="brand" routerLink="/">{{ brand }}</a>
      <div class="right"><span>{{ actorLabel }}</span><ng-content /></div>
    </header>
  `,
  styles: [`
    .navbar { display: flex; align-items: center; justify-content: space-between; gap: 1rem; min-height: 4rem; padding: 0 1.5rem; border-bottom: 1px solid #e5e7eb; background: #fff; }
    .brand { color: #111827; font-size: 1.05rem; font-weight: 750; text-decoration: none; }
    .right { display: flex; align-items: center; gap: 1rem; color: #4b5563; font-size: .875rem; }
  `]
})
export class NavbarComponent {
  @Input() brand = 'FTA';
  @Input() actorLabel = 'Workspace';
}
