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
    FormsModule 

    
   
  ],
  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [
    AutoParkService,
    {provide: "baseUrl", useValue:"https://localhost:7273/api/v1", multi: true, },
    
  ],
  bootstrap: [AppComponent]
})
export class AppModule { } 
