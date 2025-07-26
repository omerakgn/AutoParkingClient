import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { User } from '../models/user.model';
import { HttpClientService, RequestParameter } from './http-client.service';
import { UserRegistration } from '../models/user-registration';
import { ToastrService } from './toastr.service';
import { HttpErrorResponse } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  constructor(private httpClient: HttpClientService,private toastrService: ToastrService) { }

  // Get all users
  getAllUsers(): Observable<User[]> {
    const requestParameter: Partial<RequestParameter> = {
      controller: "businessowner",

    };
    return this.httpClient.get<User[]>(requestParameter);
  }

  // Get user by id
  getUser(id: number): Observable<User> {
    const requestParameter: Partial<RequestParameter> = {
      controller: "businessowner",
    };
    return this.httpClient.get<User>(requestParameter, id.toString());
  }

  
   async createUser(User: FormData): Promise<any> {
    const requestParameter: Partial<RequestParameter> = {
      controller: "businessowner",
    };
   
    return new Promise((resolve, reject) => {
      this.httpClient.post<any>(requestParameter, User).subscribe({
        next: res => {
          // Toastr mesajlarını kaldırdık, sadece response'u resolve ediyoruz
          resolve(res);
        },
        error: err => {
          // Error'u reject et
          reject(err);
        }
      });
    });
}

  // Update user
  updateUser(id: number, user: User): Observable<User> {
    const requestParameter: Partial<RequestParameter> = {
      controller: "businessowner",

    };
    return this.httpClient.put<User>(requestParameter, user, id.toString());
  }

  // Delete user
  deleteUser(id: number): Observable<void> {
    const requestParameter: Partial<RequestParameter> = {
      controller: "businessowner",
    };
    return this.httpClient.delete<void>(requestParameter, id.toString());
  }
  login(email: string, password: string) {
    const requestParameter: Partial<RequestParameter> = {
      controller: "auth",
      action: "login"
    };
    this.httpClient.post(requestParameter, { email, password })
    .subscribe((response) => {
    
    });

  }

    changePassword(email:string,password:string):Observable<any>{
     const requestParameter: Partial<RequestParameter> = {
      controller: "businessowner",
      action: "changepassword"
    };
    
   
      return this.httpClient.post<any>(requestParameter, {email, password});

  }



    private handleError(error: any) {
    if (error instanceof HttpErrorResponse) {
      // Backend'den gelen özel mesajları kontrol et
      if (error.error?.Message) {
        this.toastrService.error(error.error.Message, 'Hata');
      } else {
        // HTTP status code'a göre mesaj
        switch (error.status) {
          case 400:
            this.toastrService.error('Geçersiz kullanıcı bilgileri!', 'Doğrulama Hatası');
            break;
          case 409:
            this.toastrService.error('Bu kullanıcı zaten mevcut!', 'Çakışma Hatası');
            break;
          case 500:
            this.toastrService.error('Sunucu hatası. Lütfen daha sonra tekrar deneyin.', 'Sistem Hatası');
            break;
          default:
            this.toastrService.error('Kullanıcı oluşturulamadı. Lütfen tekrar deneyin.', 'Hata');
        }
      }
    } else {
      this.toastrService.error('Beklenmedik bir hata oluştu.', 'Hata');
    }
  }
} 