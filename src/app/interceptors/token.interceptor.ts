import { Injectable } from '@angular/core';
import {
  HttpInterceptor,
  HttpRequest,
  HttpHandler,
  HttpEvent
} from '@angular/common/http';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { Observable, from } from 'rxjs';
import { switchMap, filter, take } from 'rxjs/operators';

@Injectable()
export class TokenInterceptor implements HttpInterceptor {

  constructor(private afAuth: AngularFireAuth) { }

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {

    // authState’i bekle
    return this.afAuth.authState.pipe(
      filter(() => true),  // herhangi bir değişiklik olduğunda devam et
      take(1),             // sadece ilk değer
      switchMap(user => {
        // user varsa token al
        if (user) {
          return from(user.getIdToken()).pipe(
            switchMap(token => {
              const cloned = req.clone({
                setHeaders: {
                  Authorization: `Bearer ${token}`
                }
              });
              return next.handle(cloned);
            })
          );
        }
        // user yoksa request’i olduğu gibi gönder
        return next.handle(req);
      })
    );
  }
}
