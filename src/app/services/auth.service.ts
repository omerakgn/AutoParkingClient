import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();

  private roleSubject = new BehaviorSubject<string | null>(null);
  public role$ = this.roleSubject.asObservable();

  constructor(
    private afAuth: AngularFireAuth,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    // Local role varsa başlat
    if (isPlatformBrowser(this.platformId)) {
      const savedRole = localStorage.getItem('role');
      this.roleSubject.next(savedRole);
    }

    // Firebase authState ile eşleştir
    this.afAuth.authState.subscribe(user => {
      const isAuthenticated = !!user;
      this.isAuthenticatedSubject.next(isAuthenticated);

      if (!isAuthenticated) {
        this.roleSubject.next(null);
        // İstersen localStorage temizleme burada yapılır ama signOut metodu zaten temizler
      }
    });
  }

  /**
   * Güncel Firebase ID Token'ı döner (nullable).
   * Not: Bu fonksiyon interceptor veya spesifik istekler tarafından kullanılabilir.
   */
  async getIdToken(): Promise<string | null> {
    if (!isPlatformBrowser(this.platformId)) return null;

    const user = await this.afAuth.currentUser;
    if (!user) return null;

    // forceRefresh: false -> Firebase gerektiğinde otomatik yenileme yapar
    const token = await user.getIdToken(false);
    return token ?? null;
  }

  /**
   * Rol bilgisi uygulama içinde saklamak/okumak için.
   */
  setRole(role: string | null): void {
    if (isPlatformBrowser(this.platformId)) {
      if (role) {
        localStorage.setItem('role', role);
      } else {
        localStorage.removeItem('role');
      }
    }
    this.roleSubject.next(role);
  }

  getCurrentRole(): string | null {
    return this.roleSubject.value;
  }

  get isAuthenticated(): boolean {
    return this.isAuthenticatedSubject.value;
  }

  /**
   * Firebase oturumunu sonlandırır ve localStorage'taki auth ile ilgili öğeleri temizler.
   */
  async removeToken(): Promise<void> {
    await this.afAuth.signOut();

    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('role');
      localStorage.removeItem('Uid');
      localStorage.removeItem('tokenType');
      localStorage.removeItem('temporaryToken');
      localStorage.removeItem('tokenExpiration');
      localStorage.removeItem('allowedActions');
      // accessToken/refreshToken localinde saklamıyorsak bunlar olmayabilir; yine de temizlemek zararlı değil
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }

    this.roleSubject.next(null);
    this.isAuthenticatedSubject.next(false);
  }
}
