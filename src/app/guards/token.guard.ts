// src/app/guards/token.guard.ts
import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';

@Injectable({
  providedIn: 'root'
})
export class TokenGuard implements CanActivate {
  
  constructor(private router: Router) {}

  canActivate(route: ActivatedRouteSnapshot): boolean {
    
    
    
    const tokenType = localStorage.getItem("tokenType");
    const currentRoute = route.routeConfig?.path;
    

    
    // Token yoksa login'e yönlendir
    if (!tokenType) {
  
      this.router.navigate(['/login']);
      return false;
    }
    
    // Temporary token kontrolü
    if (tokenType === 'temporary') {
    
      
      // Temporary token ile sadece bu sayfalara erişim
      const allowedRoutes = ['changepassword', 'logout'];
      const isAllowed = allowedRoutes.some(allowedRoute => 
        currentRoute?.includes(allowedRoute)
      );
      
      if (!isAllowed) {
      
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
        
        localStorage.clear(); // Tüm token'ları temizle
        this.router.navigate(['/login']);
        return false;
      }
    }
    
    // Access token kontrolü
    if (tokenType === 'access') {
      // Access token varsa tüm sayfalara erişim var
    
      return true;
    }
    
   
    return true;
  }
}