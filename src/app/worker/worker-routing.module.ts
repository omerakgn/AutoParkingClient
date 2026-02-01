import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router'; // RouterModule import edilmeli
import { ParkingspotsListComponent } from './components/parkingspots-list/parkingspots-list.component';
import { TokenGuard } from '../guards/token.guard';
import { UpdateParkingSpotComponent } from './components/updateparkingspot/updateparkingspot.component';

const routes: Routes = [
  { path: '', redirectTo: 'parkingspotslist', pathMatch: 'full' }, // Default route
  { path: 'parkingspotslist', component: ParkingspotsListComponent, canActivate: [TokenGuard] },
  { path: 'updateparkingspot', component: UpdateParkingSpotComponent, canActivate: [TokenGuard] }
];

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(routes) // forChild kullanılmalı
  ],
  exports: [RouterModule] // RouterModule export edilmeli
})
export class WorkerRoutingModule { }