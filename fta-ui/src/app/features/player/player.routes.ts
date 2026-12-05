import { Routes } from '@angular/router';
import { PlayerShellComponent } from './layout/player-shell.component';
import { PlayerDetailsComponent } from './pages/details/player-details.component';
export const PLAYER_ROUTES: Routes = [{path:'',component:PlayerShellComponent,children:[
 {path:'',pathMatch:'full',redirectTo:'details'},
 {path:'details',component:PlayerDetailsComponent}
]}];
