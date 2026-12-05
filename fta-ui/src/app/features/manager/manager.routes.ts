import { Routes } from '@angular/router';
import { ManagerShellComponent } from './layout/manager-shell.component';
import { ManagerDetailsComponent } from './pages/details/manager-details.component';
import { ManagerTeamComponent } from './pages/team/manager-team.component';
export const MANAGER_ROUTES: Routes = [{path:'',component:ManagerShellComponent,children:[
 {path:'',component:ManagerDetailsComponent,pathMatch:'full'},{path:'details',component:ManagerDetailsComponent},{path:'team',component:ManagerTeamComponent}
]}];