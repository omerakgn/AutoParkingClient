import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { HttpClientService } from './http-client.service';
import { LoginResponse } from '../models/login/loginresponse';
import { async, firstValueFrom, observable, Observable } from 'rxjs';
import { AuthService } from './auth.service';
import { isPlatformBrowser } from '@angular/common';
import { Auth, signInWithCustomToken } from 'firebase/auth';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class UserAuthService {

  constructor(
    private httpClientService: HttpClientService,
    private authService: AuthService,
    private afAuth : AngularFireAuth,
    @Inject(PLATFORM_ID) private platformId: Object,
    private router: Router,
  ) { }

  
  // user-auth.service.ts - login metodunu güncelleyin

async login(Email: string, Password: string): Promise<any> {
    try {
        const observable: Observable<any | LoginResponse> = this.httpClientService.post<any | LoginResponse>({
            controller: "auth",
            action: "login"
        }, { Email, Password });

        const LoginResponse: LoginResponse = await firstValueFrom(observable) as LoginResponse;
        
        console.log("Backend Response:", LoginResponse);
        
        const customToken = LoginResponse.token;
        
        await this.afAuth.signInWithCustomToken(customToken);
        console.log("Custom Token:", customToken);
        
        const user = await this.afAuth.currentUser as any;
        const idToken = await user.getIdToken();
        
        console.log("Firebase ID Token:", idToken);
        
        if (isPlatformBrowser(this.platformId)) {
            
            // Token tipine göre farklı storage key'leri kullan
            if (LoginResponse.tokenType === 'temporary') {
                localStorage.setItem("temporaryToken", idToken);
                localStorage.setItem("tokenType", "temporary");
                localStorage.setItem("allowedActions", JSON.stringify(LoginResponse.allowedActions || []));
                
                // Temporary token için süre sınırı
                const expirationTime = new Date().getTime() + (LoginResponse.expiresIn! * 1000);
                localStorage.setItem("tokenExpiration", expirationTime.toString());
            } else {
                localStorage.setItem("accessToken", idToken);
                localStorage.setItem("tokenType", "access");
                localStorage.removeItem("temporaryToken");
                localStorage.removeItem("tokenExpiration");
            }

            this.authService.validateWithFirebase(idToken);
            
            if (LoginResponse.isFirstLogin) {
                console.log("İlk giriş tespit edildi, şifre değiştirme sayfasına yönlendiriliyor...");
                this.router.navigate(['/changepassword', Email]);
            } else {
                console.log("Normal giriş, dashboard'a yönlendiriliyor...");
                this.router.navigate(['/autopark']);
            }
        }

        // ✅ Başarılı login response'unu döndür
        return {
            success: true,
            data: LoginResponse,
            message: LoginResponse.isFirstLogin ? "İlk giriş tespit edildi" : "Giriş başarılı"
        };

    } catch (error: any) {
        console.error("Login hatası:", error);
        
        // ✅ Hata durumunda detaylı bilgi döndür
        let errorMessage = "Bilinmeyen bir hata oluştu";
        
        if (error.error) {
            // Backend'den gelen hata mesajı
            errorMessage = error.error.error || error.error.message || errorMessage;
        } else if (error.message) {
            errorMessage = error.message;
        }

        return {
            success: false,
            message: errorMessage,
            error: error
        };
    }
}

}
