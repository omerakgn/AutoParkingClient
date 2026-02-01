import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router); // Router servisini inject ediyoruz

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      
      // Eğer gelen hata 401 (Unauthorized) ise
      if (error.status == 401) {
        
        // 1. (Opsiyonel) LocalStorage'ı temizle
        localStorage.removeItem('token'); 
        
        
        // 2. Login sayfasına yönlendir
        router.navigate(['/login']);
      }

      // Hatayı fırlatmaya devam et (Component tarafı da hatadan haberdar olsun)
      return throwError(() => error);
    })
  );
};