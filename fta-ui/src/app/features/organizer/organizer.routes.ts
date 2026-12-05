import { Routes } from '@angular/router';
import { OrganizerShellComponent } from './layout/organizer-shell.component';
import { OrganizerDetailsComponent } from './pages/details/organizer-details.component';
import { OrganizerRefereesComponent } from './pages/referees/organizer-referees.component';
import { OrganizerTournamentsComponent } from './pages/tournaments/organizer-tournaments.component';
import { OrganizerTournamentsComponent } from './pages/tournaments/organizer-tournaments.component';
export const ORGANIZER_ROUTES: Routes = [{ path: '', component: OrganizerShellComponent, children: [
 { path: '', component: OrganizerDetailsComponent, pathMatch: 'full' }, { path: 'details', component: OrganizerDetailsComponent },
 { path: 'referees', component: OrganizerRefereesComponent },
 { path: 'tournaments', component: OrganizerTournamentsComponent },
 { path: 'tournaments', component: OrganizerTournamentsComponent }
]}];