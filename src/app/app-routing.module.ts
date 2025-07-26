import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AutoParkFormComponent } from './components/auto-park-form/auto-park-form.component';
import { AutoParkListComponent } from './components/auto-park-list/auto-park-list.component';
import { HomeComponent } from './components/home/home.component';
import { LoginComponent } from './components/login/login.component';
import { UserRegisterComponent } from './components/user-register/user-register.component';
import { ChangepasswordComponent } from './components/changepassword/changepassword.component';
import { TokenGuard } from './guards/token.guard';
import { ChangePasswordWithMailComponent } from './components/changepasswordwithmail/changepasswordwithmail.component';
const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'autopark', component: AutoParkListComponent ,  canActivate: [TokenGuard]},
  { path: 'autopark/new', component: AutoParkFormComponent,  canActivate: [TokenGuard]},
  { path: 'autopark/edit/:id', component: AutoParkFormComponent,  canActivate: [TokenGuard] },
  { path: 'login', component: LoginComponent},
  { path: 'userregister', component: UserRegisterComponent},
  { path: 'changepassword/:email', component: ChangepasswordComponent,  canActivate: [TokenGuard]},
  { path: 'changepasswordwithmail', component: ChangePasswordWithMailComponent }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { } 