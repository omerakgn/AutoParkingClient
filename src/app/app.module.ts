import { CUSTOM_ELEMENTS_SCHEMA, NgModule, PLATFORM_ID } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AppComponent } from './app.component';
import { AutoParkListComponent } from './components/auto-park-list/auto-park-list.component';
import { AutoParkFormComponent } from './components/auto-park-form/auto-park-form.component';
import { AutoParkService } from './services/auto-park.service';
import { NgxSpinnerModule } from 'ngx-spinner';
import { NavbarComponent } from './components/navbar/navbar.component';
import { HomeComponent } from './components/home/home.component';
import { AppRoutingModule } from './app-routing.module';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { LoginComponent } from './components/login/login.component';
import { JwtModule } from '@auth0/angular-jwt';
import { environment } from './environments/environment';
import { UserRegisterComponent } from './components/user-register/user-register.component';
import { ChangepasswordComponent } from './components/changepassword/changepassword.component';
import { ToastrComponent } from './components/toastr/toastr.component';
import { ChangePasswordWithMailComponent } from './components/changepasswordwithmail/changepasswordwithmail.component';
import { AngularFireModule } from '@angular/fire/compat';
import { AngularFireAuthModule } from '@angular/fire/compat/auth';
import { LocationPickerComponent } from './components/location-picker/location-picker.component';
import { BasicInfoStepComponent } from './components/auto-park-form/steps/basic-info-step/basic-info-step.component';
import { FeaturesDistributionStepComponent } from './components/auto-park-form/steps/features-distribution-step/features-distribution-step.component';
import { PricingStepComponent } from './components/auto-park-form/steps/pricing-step/pricing-step.component';
import { WorkersStepComponent } from './components/auto-park-form/steps/workers-step/workers-step.component';
import { ParkingSpotsStepComponent } from './components/auto-park-form/steps/parking-spots-step/parking-spots-step.component';
import { PhotoUploadComponent } from './components/photo-upload/photo-upload.component';
import { ConfirmDialogComponent } from './shared/dialogs/confirm-dialog/confirm-dialog.component';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { BootstrapModalComponent } from './shared/modal/bootstrap-modal/bootstrap-modal.component';
import { GoogleMapsModule } from '@angular/google-maps';

const firebaseConfig = {
  apiKey: "AIzaSyBZl_5cLtvID8EXH34W8pOG-B4uMPM6ppo",
  authDomain: "beeparkapp-no11.firebaseapp.com",
  projectId: "beeparkapp-no11",
  storageBucket: "beeparkapp-no11.firebasestorage.app",
  messagingSenderId: "796648707620",
  appId: "1:796648707620:web:7b0fdbe5632863d206aab1"
};


@NgModule({
  declarations: [
    AppComponent,
    AutoParkListComponent,
    AutoParkFormComponent,
    NavbarComponent,
    HomeComponent,
    LoginComponent,
    UserRegisterComponent,
    ChangepasswordComponent,
    ToastrComponent,
    ChangePasswordWithMailComponent,
    LocationPickerComponent,
    BasicInfoStepComponent,
    FeaturesDistributionStepComponent,
    PricingStepComponent,
    WorkersStepComponent,
    ParkingSpotsStepComponent,
    PhotoUploadComponent,
    ConfirmDialogComponent,
    BootstrapModalComponent,
    
  ],
  imports: [
    
    BrowserModule,
    HttpClientModule,
    CommonModule,
    ReactiveFormsModule,
    AppRoutingModule,
    NgxSpinnerModule,
    BrowserAnimationsModule,
    JwtModule.forRoot({
      config: {

        tokenGetter: () => {
        
          if (isPlatformBrowser(PLATFORM_ID)) {
            return localStorage.getItem("accessToken");
          }
          return null; 
        },
        allowedDomains: ["localhost:7273"],
      }
    }),
    AngularFireModule.initializeApp(firebaseConfig),
    AngularFireAuthModule,
    FormsModule,
    DragDropModule,
    MatDialogModule,
    MatButtonModule,
    GoogleMapsModule

    
   
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    AutoParkService,
    {provide: "baseUrl", useValue:"https://localhost:7273/api/v1", multi: true, },
    
  ],
  bootstrap: [AppComponent]
})
export class AppModule { } 
