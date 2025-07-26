// src/app/guards/token.guard.ts
import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class TokenGuard implements CanActivate {
  
  constructor(private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    
    console.log('TokenGuard çalışıyor, kontrol edilen route:', route.routeConfig?.path);
    
    const tokenType = localStorage.getItem("tokenType");
    const currentRoute = route.routeConfig?.path;
    
    console.log('Token tipi:', tokenType);
    console.log('Gidilmek istenen route:', currentRoute);
    
    // Token yoksa login'e yönlendir
    if (!tokenType) {
      console.log('Token yok, login sayfasına yönlendiriliyor');
      this.router.navigate(['/login']);
      return false;
    }
    
    // Temporary token kontrolü
    if (tokenType === 'temporary') {
      console.log('Temporary token tespit edildi');
      
      // Temporary token ile sadece bu sayfalara erişim
      const allowedRoutes = ['changepassword', 'logout'];
      const isAllowed = allowedRoutes.some(allowedRoute => 
        currentRoute?.includes(allowedRoute)
      );
      
      if (!isAllowed) {
        console.log('Temporary token ile bu sayfaya erişim yok, şifre değiştirme sayfasına yönlendiriliyor');
        const currentUrl = this.router.url;
        const emailFromUrl = currentUrl.split('/').pop(); // Son segment'i al
        
        
        const userEmail = localStorage.getItem('userEmail');
        
        if (userEmail) {
          this.router.navigate(['/changepassword', userEmail]);
        } else {
          // Email yoksa login'e yönlendir
          this.router.navigate(['/login']);
        }
        return false;
      }
      
      // Token süresini kontrol et
      const expiration = localStorage.getItem("tokenExpiration");
      if (expiration && new Date().getTime() > parseInt(expiration)) {
        console.log('Token süresi dolmuş, login sayfasına yönlendiriliyor');
        localStorage.clear(); // Tüm token'ları temizle
        this.router.navigate(['/login']);
        return false;
      }
    }
    
    // Access token kontrolü
    if (tokenType === 'access') {
      // Access token varsa tüm sayfalara erişim var
      console.log('Access token ile erişim sağlandı');
      return true;
    }
    
    console.log('Guard kontrolü başarılı');
    return true;
  }
}