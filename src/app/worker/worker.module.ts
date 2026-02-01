import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ParkingspotsListComponent } from './components/parkingspots-list/parkingspots-list.component';
import { WorkerRoutingModule } from './worker-routing.module';
import { UpdateParkingSpotComponent } from './components/updateparkingspot/updateparkingspot.component';
import {  NgxSpinnerModule } from "ngx-spinner";



@NgModule({
  declarations: [
    ParkingspotsListComponent,
    UpdateParkingSpotComponent
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    WorkerRoutingModule,
    NgxSpinnerModule
]
})
export class WorkerModule { }
