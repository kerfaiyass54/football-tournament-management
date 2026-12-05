import { Routes } from '@angular/router';
import { ActorHomeComponent } from '../../shared/components/actor-home/actor-home.component';

export const BUILDER_ROUTES: Routes = [
  { path: '', component: ActorHomeComponent, data: { title: 'Builder' } }
];
