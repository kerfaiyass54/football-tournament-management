import {Routes} from '@angular/router';
import {SupporterShellComponent} from './layout/supporter-shell.component';
import {SupporterDetailsComponent} from './pages/details/supporter-details.component';
export const SUPPORTER_ROUTES:Routes=[{path:'',component:SupporterShellComponent,children:[{path:'',pathMatch:'full',redirectTo:'details'},{path:'details',component:SupporterDetailsComponent}]}];