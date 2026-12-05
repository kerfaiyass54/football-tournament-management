import { Routes } from '@angular/router';
import { TeamShellComponent } from './layout/team-shell.component';
import { TeamDashboardComponent } from './pages/dashboard/team-dashboard.component';
import { TeamPlaceholderComponent } from './pages/team-placeholder.component';

export const TEAM_ROUTES: Routes = [{
  path: '', component: TeamShellComponent, children: [
    { path: '', component: TeamDashboardComponent, pathMatch: 'full' },
    { path: 'players', component: TeamPlaceholderComponent, data: { title: 'Players', eyebrow: 'Squad management', icon: 'bi-people' } },
    { path: 'manager', component: TeamPlaceholderComponent, data: { title: 'Manager', eyebrow: 'Leadership', icon: 'bi-person-badge' } },
    { path: 'transfers', component: TeamPlaceholderComponent, data: { title: 'Transfers', eyebrow: 'Squad planning', icon: 'bi-arrow-left-right' } },
    { path: 'tournaments', component: TeamPlaceholderComponent, data: { title: 'Tournaments', eyebrow: 'Competition centre', icon: 'bi-trophy' } },
    { path: 'schedule', component: TeamPlaceholderComponent, data: { title: 'Schedule', eyebrow: 'Fixtures & calendar', icon: 'bi-calendar3' } },
    { path: 'trainings', component: TeamPlaceholderComponent, data: { title: 'Trainings', eyebrow: 'Performance & preparation', icon: 'bi-activity' } },
    { path: 'buildings', component: TeamPlaceholderComponent, data: { title: 'Facilities', eyebrow: 'Stadium & training grounds', icon: 'bi-buildings' } }
  ]
}];