import { Routes } from '@angular/router';
import { ActorHomeComponent } from '../../shared/components/actor-home/actor-home.component';

export const ORGANIZER_ROUTES: Routes = [
  { path: '', component: ActorHomeComponent, data: { title: 'Organizer' } }
];
