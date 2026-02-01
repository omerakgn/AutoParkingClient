import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './common/components/home/home.component';
import { LoginComponent } from './common/components/login/login.component';
import { ChangepasswordComponent } from './common/components/changepassword/changepassword.component';
import { TokenGuard } from './guards/token.guard';
import { ChangePasswordWithMailComponent } from './common/components/changepasswordwithmail/changepasswordwithmail.component';
import { UserRegisterComponent } from './admin/components/user-register/user-register.component';
import { UserProfileComponent } from './common/components/user-profile/user-profile.component';

const routes: Routes = [
  { path: '', component: HomeComponent },
  {
    path: 'admin',
    loadChildren: () => import('./admin/admin.module').then(m => m.AdminModule),
    canActivate: [TokenGuard] // Admin erişimi için guard ekleyebilirsiniz
  },
  {
    path: 'worker',
    loadChildren: () => import('./worker/worker.module').then(m => m.WorkerModule),
    canActivate: [TokenGuard] // Worker erişimi için guard ekleyebilirsiniz
  },
  { path: 'login', component: LoginComponent },
  { path: 'changepassword/:email', component: ChangepasswordComponent, canActivate: [TokenGuard] },
  { path: 'changepasswordwithmail', component: ChangePasswordWithMailComponent },
  { path: 'userregister', component: UserRegisterComponent}, 
  {path: 'userprofile', component: UserProfileComponent, canActivate: [TokenGuard]},
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }