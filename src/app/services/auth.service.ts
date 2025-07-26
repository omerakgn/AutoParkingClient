import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { HttpClientService, RequestParameter } from './http-client.service';
import { JwtHelperService } from '@auth0/angular-jwt';
import { isPlatformBrowser } from '@angular/common';
import { Auth } from '@angular/fire/auth';
import { AngularFireAuth } from '@angular/fire/compat/auth';
import { BehaviorSubject } from 'rxjs';
import { HttpHeaders } from '@angular/common/http';
import { User } from '../models/user.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  
  private isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  public isAuthenticated$ = this.isAuthenticatedSubject.asObservable();
    
  constructor(private jwtHelper: JwtHelperService,
    private auth: AngularFireAuth,
    @Inject(PLATFORM_ID) private platformId: Object,
    private httpClient: HttpClientService) 
    
   {
    this.auth.authState.subscribe(user => {
      const isAuthenticated = !!user;
      this.isAuthenticatedSubject.next(isAuthenticated);
      console.log('Auth durumu değişti:', isAuthenticated);
    });

  }

  getToken():string | null{
  
    if(isPlatformBrowser(this.platformId)){
      const token = localStorage.getItem("accessToken");
      console.log(token,"token");
      return token;
    }
    return null;
  }
  

  public async validateWithFirebase(backendToken: string) {
    try {
      console.log(backendToken,"backendToken");
      const decodedToken = await this.verifyToken(backendToken);
      _isAuthenticated = true;
      console.log(_isAuthenticated,"_isAuthenticated");
      if(_isAuthenticated != true){
        this.removeToken();
      }
    } catch (error) {
      console.error('Token doğrulama başarısız:', error);
    }
  }


  public async verifyToken(token: string) {
    console.log('Token doğrulanıyor...', this.auth.idToken);
    return await this.auth.idToken;
  }
  
  identityCheck(): boolean {
    if (isPlatformBrowser(this.platformId)) {
      const token: string | null = this.getToken();
      let expired: boolean = true;  
  
      if (token) {
        expired = this.jwtHelper.isTokenExpired(token);
      }
  
      _isAuthenticated = token != null && !expired;
      
      if(!_isAuthenticated) {
        localStorage.removeItem('accessToken'); 
        console.log('Token removed due to unauthenticated state.');
      }
    } 
    
    else {
      _isAuthenticated = false; 
    }
  
    return _isAuthenticated;
  }
  
  
  get isAdmin(): boolean {
    const token: string | null = this.getToken()as string;
  
    if (token) {
      const decodedToken = this.jwtHelper.decodeToken(token);
  
      const roles = decodedToken['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
   
      const payload = JSON.parse(atob(token.split('.')[1]));
      const exp = payload.exp * 1000;
      const now = Date.now();
  
      if (now > exp) {
        localStorage.removeItem('accessToken'); 
        console.log('Token süresi doldu ve silindi.');
      }
  
  
      if (Array.isArray(roles)) {   
        return roles.includes('Admin');
      } else if (typeof roles === 'string') { 
      
        return roles === 'Admin';
      }
    }
    
    return false;
  }
  
    get isAuthenticated(): boolean {
      return this.isAuthenticatedSubject.value;
    }
    
    removeToken(){
      return this.auth.signOut().then(() => {
       
        localStorage.removeItem('tokenType');
        localStorage.removeItem('tokenExpiration');
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        localStorage.removeItem('userEmail');
        
       
      });
      }
   //Sunucuda getuser diye bir method yok. Id veya mail adresi ile user verisini çekebiliriz bunu düzelt. user-service de getuserbyid var.
    async getUser(){
      console.log("getUser");
      if(isPlatformBrowser(this.platformId)){
        const token = this.getToken();
        console.log(token,"token GETUSER");
        const user = await this.auth.currentUser as any;
      

       //await user.getIdToken();
        const idToken =  await localStorage.getItem("accessToken");
        console.log(idToken,"idToken");
        if(idToken){  
          console.log("İF BLOĞUNA GİRDİ AUTH SERVİCE");
          const user = this.httpClient.get<string>(
            { 
              action:"getuser",
              controller: "user",
            },
          ).subscribe((response) => {
            console.log("RESPONSE AUTH SERVİCE",response);
          
          });
        }
        
      }
      
    }
}
export let _isAuthenticated: boolean;