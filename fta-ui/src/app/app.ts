import { Component, inject, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { SidebarComponent } from './shared/components/sidebar/sidebar.component';
@Component({ selector: 'app-root', standalone: true, imports: [RouterOutlet, NavbarComponent, SidebarComponent], templateUrl: './app.html', styleUrl: './app.css' })
export class App {
 private readonly router = inject(Router);
 readonly isWorkspaceRoute = signal(this.isWorkspace(this.router.url));
 protected readonly title = 'Football Tournament Management';
 protected readonly navigation = [
  { label: 'Admin', route: '/admin' }, { label: 'Supporter', route: '/supporter' },
  { label: 'Player', route: '/player' }, { label: 'Manager', route: '/manager' },
  { label: 'Referee', route: '/referee' }, { label: 'Organizer', route: '/organizer' }, { label: 'Builder', route: '/builder' }
 ];
 constructor() { this.router.events.pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd), takeUntilDestroyed())
  .subscribe(event => this.isWorkspaceRoute.set(this.isWorkspace(event.urlAfterRedirects))); }
 private isWorkspace(url: string): boolean { return url.startsWith('/team') || url.startsWith('/organizer'); }
}
