import { CUSTOM_ELEMENTS_SCHEMA, NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AutoParkListComponent } from './components/auto-park-list/auto-park-list.component';
import { AutoParkFormComponent } from './components/auto-park-form/auto-park-form.component';
import { NavbarComponent } from '../common/components/navbar/navbar.component';
import { LoginComponent } from '../common/components/login/login.component';
import { UserRegisterComponent } from './components/user-register/user-register.component';
import { BasicInfoStepComponent } from './components/auto-park-form/steps/basic-info-step/basic-info-step.component';
import { FeaturesDistributionStepComponent } from './components/auto-park-form/steps/features-distribution-step/features-distribution-step.component';
import { ParkingSpotsStepComponent } from './components/auto-park-form/steps/parking-spots-step/parking-spots-step.component';
import { PricingStepComponent } from './components/auto-park-form/steps/pricing-step/pricing-step.component';
import { WorkersStepComponent } from './components/auto-park-form/steps/workers-step/workers-step.component';
import { LocationPickerComponent } from './components/location-picker/location-picker.component';
import { PhotoUploadComponent } from './components/photo-upload/photo-upload.component';
import { AdminRoutingModule } from './admin-routing.module';
import { NgxSpinnerModule } from 'ngx-spinner';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { GoogleMapsModule } from '@angular/google-maps';
import { BootstrapModalComponent } from '../shared/modal/bootstrap-modal/bootstrap-modal.component';
import { AdminParkingspotsListComponent } from './components/admin-parkingspots-list/admin-parkingspots-list.component';
import { AdminUpdateparkingspotComponent } from './components/admin-updateparkingspot/admin-updateparkingspot.component';



@NgModule({
  declarations: [
        AutoParkListComponent,
        AutoParkFormComponent,
        LoginComponent,
        UserRegisterComponent,
        LocationPickerComponent,
        BasicInfoStepComponent,
        FeaturesDistributionStepComponent,
        PricingStepComponent,
        WorkersStepComponent,
        ParkingSpotsStepComponent,
        PhotoUploadComponent,
        BootstrapModalComponent,
        AdminParkingspotsListComponent,
        AdminUpdateparkingspotComponent
        
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  imports: [
    CommonModule,
    AdminRoutingModule,
    NgxSpinnerModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    FormsModule,
    DragDropModule,
 
    
    GoogleMapsModule,


  ],

})
export class AdminModule { }
