import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeComponent } from './common/components/home/home.component';
import { LoginComponent } from './common/components/login/login.component';
import { ChangepasswordComponent } from './common/components/changepassword/changepassword.component';
import { TokenGuard } from './guards/token.guard';
import { ChangePasswordWithMailComponent } from './common/components/changepasswordwithmail/changepasswordwithmail.component';
import { UserRegisterComponent } from './admin/components/user-register/user-register.component';
import { UserProfileComponent } from './common/components/user-profile/user-profile.component';
import { TermsPrivacyComponent } from './common/components/terms-privacy/terms-privacy.component';
import { EulaComponent } from './common/components/eula/eula.component';
import { ContactComponent } from './common/components/contact/contact.component';
import { AccountDeleteComponent } from './common/components/account-delete/account-delete.component';
import { AboutComponent } from './common/components/about/about.component';
import { BusinessModelComponent } from './common/components/business-model/business-model.component';
import { FaqComponent } from './common/components/faq/faq.component';
import { TermsServiceComponent } from './common/components/terms-service/terms-service.component';
import { CancellationPolicyComponent } from './common/components/cancellation-policy/cancellation-policy.component';
import { MainLayoutComponent } from './layouts/main-layout/main-layout.component';
import { BlankLayoutComponent } from './layouts/blank-layout/blank-layout.component';

const routes: Routes = [
  {
    path:'',
    component: MainLayoutComponent,
    children:[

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
      {path: 'terms-privacy', component:TermsPrivacyComponent},
      {path: 'terms-service', component:TermsServiceComponent},
      {path: 'eula', component:EulaComponent},
      {path: 'contact', component: ContactComponent },
      {path: 'account-delete', component: AccountDeleteComponent},
      {path: 'about', component:AboutComponent},
      {path: 'business-model', component:BusinessModelComponent},
      {path: 'faq', component: FaqComponent },
      {path: 'cancellation-policy', component: CancellationPolicyComponent},
    ]
  },
  {
    path:'',
    component: BlankLayoutComponent,
    children:[
        {
          path: 'auth/action',
          loadChildren: () => import('./mobile/mobile.module').then(m => m.MobileModule)
        }
    ]
  },
  { path: '**', redirectTo: '' }

];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }