import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router'; // RouterModule import edilmeli
import { TokenGuard } from '../guards/token.guard';
import { AutoParkFormComponent } from './components/auto-park-form/auto-park-form.component';
import { AutoParkListComponent } from './components/auto-park-list/auto-park-list.component';
import { UserRegisterComponent } from './components/user-register/user-register.component';
import { AdminParkingspotsListComponent } from './components/admin-parkingspots-list/admin-parkingspots-list.component';
import { AdminUpdateparkingspotComponent } from './components/admin-updateparkingspot/admin-updateparkingspot.component';

const routes: Routes = [
  { path: '', redirectTo: 'autopark', pathMatch: 'full' }, // Default route
  { path: 'autopark', component: AutoParkListComponent, canActivate: [TokenGuard] },
  { path: 'autopark/new', component: AutoParkFormComponent, canActivate: [TokenGuard] },
  { path: 'autopark/edit/:id', component: AutoParkFormComponent, canActivate: [TokenGuard] },
  {path: 'adminparkingspotslist', component: AdminParkingspotsListComponent, canActivate: [TokenGuard]},
  {
  path: 'updateparkingspot', component: AdminUpdateparkingspotComponent, canActivate: [TokenGuard]}
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes) // forChild kullanılmalı
  ],
  exports: [RouterModule] // RouterModule export edilmeli
})
export class AdminRoutingModule { }