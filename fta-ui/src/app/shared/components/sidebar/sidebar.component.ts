import { Component, Input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

export interface SidebarLink { label: string; route: string; }

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <aside class="sidebar" aria-label="Main navigation">
      @for (link of links; track link.route) {
        <a [routerLink]="link.route" routerLinkActive="active">{{ link.label }}</a>
      }
    </aside>
  `,
  styles: [`
    .sidebar { display: flex; flex-direction: column; gap: .35rem; min-width: 13rem; padding: 1rem; border-right: 1px solid #e5e7eb; background: #fff; }
    a { padding: .7rem .85rem; border-radius: .6rem; color: #4b5563; font-size: .9rem; text-decoration: none; }
    a:hover, a.active { color: #14532d; background: #f0fdf4; }
  `]
})
export class SidebarComponent {
  @Input() links: SidebarLink[] = [];
}
