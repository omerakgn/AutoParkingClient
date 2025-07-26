import { Injectable } from '@angular/core';
import { HttpClientService, RequestParameter } from './http-client.service';

@Injectable({
  providedIn: 'root'
})
export class EmailService {

  constructor(private httpClient: HttpClientService) { }



  async sendEmail(Email: Body): Promise<any> {
      const requestParameter: Partial<RequestParameter> = {
        controller: "businessowner",
      };
     
      return new Promise((resolve, reject) => {
        this.httpClient.post<any>(requestParameter, Email).subscribe({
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
}
