import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { SidebarComponent } from './shared/components/sidebar/sidebar.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, NavbarComponent, SidebarComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = 'Football Tournament Management';
  protected readonly navigation = [
    { label: 'Admin', route: '/admin' },
    { label: 'Supporter', route: '/supporter' },
    { label: 'Player', route: '/player' },
    { label: 'Manager', route: '/manager' },
    { label: 'Referee', route: '/referee' },
    { label: 'Organizer', route: '/organizer' },
    { label: 'Builder', route: '/builder' }
  ];
}
