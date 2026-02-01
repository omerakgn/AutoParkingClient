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
        const observable: Observable<any | LoginResponse> = await this.httpClientService.post<any | LoginResponse>({
            controller: "auth",
            action: "login"
        }, { Email, Password });

        const loginResponse: LoginResponse = await firstValueFrom(observable) as LoginResponse;
        
     const customToken = loginResponse.token;
      if (!customToken) {
        return { success: false, message: 'Sunucudan token alınamadı.' };
      }

      // Firebase ile giriş
      await this.afAuth.signInWithCustomToken(customToken);

      // Güncel Firebase user
      const user = await this.afAuth.currentUser as any;
      if (user && isPlatformBrowser(this.platformId)) {
        localStorage.setItem('Uid', user.uid);
      }

      // Rolü ve gerekli client-side bilgileri sakla (AuthService üzerinden)
      this.authService.setRole(loginResponse.role ?? null);

      // Token tipine göre temporary davranış (geçici token vs)
      if (isPlatformBrowser(this.platformId)) {
        if (loginResponse.tokenType === 'temporary') {
          // temporary token (frontend tarafında sadece kontrol amaçlı saklanabilir)
          localStorage.setItem("tokenType", "temporary");
          localStorage.setItem("allowedActions", JSON.stringify(loginResponse.allowedActions || []));
          if (loginResponse.expiresIn) {
            const expirationTime = Date.now() + (loginResponse.expiresIn * 1000);
            localStorage.setItem("tokenExpiration", expirationTime.toString());
          }
        } else {
          localStorage.setItem("tokenType", "access");
          localStorage.removeItem("temporaryToken");
          localStorage.removeItem("tokenExpiration");
        }
      }

      // Yönlendirme: backend'den dönen role veya isFirstLogin'a göre yönlendir
      if (loginResponse.isFirstLogin) {
        this.router.navigate(['/changepassword', Email]);
      } else if (loginResponse.role === 'admin') {
        this.router.navigate(['/autopark']);
      } else if (loginResponse.role === 'worker') {
        const uid = user?.uid;
        this.router.navigate(['worker/parkingspotslist'], { queryParams: { Uid: uid } });
      } else {
        this.router.navigate(['/autopark']);
      }

      return { success: true, message: 'Giriş başarılı', data: loginResponse };

    } catch (error: any) {
      console.error('Login hatası:', error);
      let errorMessage = 'Bilinmeyen bir hata oluştu';
      if (error?.error) {
        errorMessage = error.error.error || error.error.message || errorMessage;
      } else if (error?.message) {
        errorMessage = error.message;
      }

      return { success: false, message: errorMessage };
    }
  }

  /**
   * Basit sign out wrapper
   */
  async logout(): Promise<void> {
    await this.authService.removeToken();
    await this.router.navigate(['/login']);
  }
}