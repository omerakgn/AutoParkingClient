import { CUSTOM_ELEMENTS_SCHEMA, NgModule, PLATFORM_ID } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { RouterModule } from '@angular/router';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { AppComponent } from './app.component';
import { AutoParkListComponent } from './admin/components/auto-park-list/auto-park-list.component';
import { AutoParkFormComponent } from './admin/components/auto-park-form/auto-park-form.component';
import { AutoParkService } from './services/auto-park.service';
import { NgxSpinnerModule } from 'ngx-spinner';
import { NavbarComponent } from './common/components/navbar/navbar.component';
import { HomeComponent } from './common/components/home/home.component';
import { AppRoutingModule } from './app-routing.module';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { LoginComponent } from './common/components/login/login.component';
import { JwtModule } from '@auth0/angular-jwt';
import { UserRegisterComponent } from './admin/components/user-register/user-register.component';
import { ChangepasswordComponent } from './common/components/changepassword/changepassword.component';
import { ToastrComponent } from './common/components/toastr/toastr.component';
import { ChangePasswordWithMailComponent } from './common/components/changepasswordwithmail/changepasswordwithmail.component';
import { AngularFireModule } from '@angular/fire/compat';
import { AngularFireAuthModule } from '@angular/fire/compat/auth';
import { LocationPickerComponent } from './admin/components/location-picker/location-picker.component';
import { BasicInfoStepComponent } from './admin/components/auto-park-form/steps/basic-info-step/basic-info-step.component';
import { FeaturesDistributionStepComponent } from './admin/components/auto-park-form/steps/features-distribution-step/features-distribution-step.component';
import { PricingStepComponent } from './admin/components/auto-park-form/steps/pricing-step/pricing-step.component';
import { WorkersStepComponent } from './admin/components/auto-park-form/steps/workers-step/workers-step.component';
import { ParkingSpotsStepComponent } from './admin/components/auto-park-form/steps/parking-spots-step/parking-spots-step.component';
import { PhotoUploadComponent } from './admin/components/photo-upload/photo-upload.component';
import { ConfirmDialogComponent } from './shared/dialogs/confirm-dialog/confirm-dialog.component';
import { MatDialogModule } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { BootstrapModalComponent } from './shared/modal/bootstrap-modal/bootstrap-modal.component';
import { GoogleMapsModule } from '@angular/google-maps';
import { WorkerModule } from './worker/worker.module';
import { AdminModule } from './admin/admin.module';
import { TokenInterceptor } from './interceptors/token.interceptor';
import { DeleteConfirmDialogComponent } from './shared/dialogs/delete-confirm-dialog/delete-confirm-dialog.component';
import { UserProfileComponent } from './common/components/user-profile/user-profile.component';
import { FooterComponent } from './common/components/footer/footer.component';
import { environment } from '../environments/environment.prod';
import { TermsPrivacyComponent } from './common/components/terms-privacy/terms-privacy.component';
import { EulaComponent } from './common/components/eula/eula.component';
import { ContactComponent } from './common/components/contact/contact.component';
import { AccountDeleteComponent } from './common/components/account-delete/account-delete.component';
import { AboutComponent } from './common/components/about/about.component';
import { BusinessModelComponent } from './common/components/business-model/business-model.component';
import { FaqComponent } from './common/components/faq/faq.component';
import { TermsServiceComponent } from './common/components/terms-service/terms-service.component';
import { CancellationPolicyComponent } from './common/components/cancellation-policy/cancellation-policy.component';
import { MobileModule } from './mobile/mobile.module';
import { MainLayoutComponent } from './layouts/main-layout/main-layout.component';
import { BlankLayoutComponent } from './layouts/blank-layout/blank-layout.component';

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
    HomeComponent,    
    ChangepasswordComponent,
    ToastrComponent,
    ChangePasswordWithMailComponent,
    NavbarComponent,
    ConfirmDialogComponent,
    DeleteConfirmDialogComponent,
    UserProfileComponent,
    FooterComponent,
    TermsPrivacyComponent,
    EulaComponent,
    ContactComponent,
    AccountDeleteComponent,
    AboutComponent,
    BusinessModelComponent,
    FaqComponent,
    TermsServiceComponent,
    CancellationPolicyComponent,
    MainLayoutComponent,
    BlankLayoutComponent,

    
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
        allowedDomains: [new URL(environment.apiUrl).host],
      }
    }),
    AngularFireModule.initializeApp(firebaseConfig),
    AngularFireAuthModule,
    FormsModule,
    DragDropModule,
    MatDialogModule,
    MatButtonModule, 
    WorkerModule,
    AdminModule,
    MobileModule

    
   
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    AutoParkService,
    {provide: "baseUrl", useValue:"https://beforepark.com/api/v1", multi: true, },
    {
    provide: HTTP_INTERCEPTORS,
    useClass: TokenInterceptor,
    multi: true
  }
    
  ],
  bootstrap: [AppComponent]
})
export class AppModule { } 
