import { Routes } from '@angular/router';
import { OrganizerShellComponent } from './layout/organizer-shell.component';
import { OrganizerDetailsComponent } from './pages/details/organizer-details.component';
import { OrganizerTournamentsComponent } from './pages/tournaments/organizer-tournaments.component';
import { OrganizerTournamentsComponent } from './pages/tournaments/organizer-tournaments.component';
export const ORGANIZER_ROUTES: Routes = [{ path: '', component: OrganizerShellComponent, children: [
 { path: '', component: OrganizerDetailsComponent, pathMatch: 'full' }, { path: 'details', component: OrganizerDetailsComponent },
 { path: 'tournaments', component: OrganizerTournamentsComponent },
 { path: 'tournaments', component: OrganizerTournamentsComponent }
]}];