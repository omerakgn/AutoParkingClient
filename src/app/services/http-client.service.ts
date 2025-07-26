import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class HttpClientService {
  constructor(private httpClient: HttpClient, @Inject("baseUrl") private baseUrl: string,
 ) { }
  
  private url(requestParameter: Partial<RequestParameter>): string {
    return `${requestParameter.baseUrl ? requestParameter.baseUrl : this.baseUrl}/${requestParameter.controller}${requestParameter.action ? `/${requestParameter.action}` : "" }`;
  }
  get<T>(requestParameter: Partial<RequestParameter>, id?: string): Observable<T> {
    let url: string= "";
    if (requestParameter.queryString) {
      url += `?${requestParameter.queryString}`;
    }
    
    if(id != null){
      url = `${this.url(requestParameter)}/${id}`;
    }
    else{
      url =`${this.url(requestParameter)}`;
      }
      
      let headers = requestParameter.headers || new HttpHeaders({
        'Content-Type': 'application/json'
      });
      
      headers= headers.set('Authorization' , "Bearer " + localStorage.getItem("accessToken")as string);
    
      return this.httpClient.get<T>(url, { headers : headers});
  }

  post<T>(requestParameter: Partial<RequestParameter>, body: Partial<T>): Observable<T> {
    let url: string = "";
    if (requestParameter.fullEndPoint) {
      url = requestParameter.fullEndPoint;
    } else {
      url = `${this.url(requestParameter)}`;
    }
    
    let headers = requestParameter.headers;

    if (body instanceof FormData) {
      
      headers = headers?.delete('Content-Type') || new HttpHeaders();
    } else {
      
      headers = headers || new HttpHeaders({'Content-Type': 'application/json'});
    }
    console.log("HEADERS 1 :", headers);

    headers= headers.set('Authorization' , "Bearer " + localStorage.getItem("accessToken")as string);

    console.log("HEADERS 2 :  ",headers);
    console.log("POST İŞLEMİ : ", url); 
    console.log("BODY :", body);
    return this.httpClient.post<T>(url, body, {headers});
  }

  put<T>(requestParameter: Partial<RequestParameter>, body: Partial<T>, id?: string): Observable<T> {
    let url: string = "";
    if(requestParameter.fullEndPoint){
      url = requestParameter.fullEndPoint;
    }
    if(id==null){
      url = `${this.url(requestParameter)}`;
    }
    else{
      url = `${this.url(requestParameter)}/${id}`;
    }

    let headers = requestParameter.headers || new HttpHeaders({
      'Authorization' : "Bearer " + localStorage.getItem("accessToken")as string
      
    });
        
    return this.httpClient.put<T>(url, body, { headers: headers  });
  }

  delete<T>(requestParameter:Partial<RequestParameter>, id: string): Observable<T> {
    let url: string = "";
    if(requestParameter.fullEndPoint){
      url = requestParameter.fullEndPoint;
    }
    else{
      url = `${this.url(requestParameter)}/${id}`;
    }
    let headers = requestParameter.headers || new HttpHeaders({
      'Authorization' : "Bearer " + localStorage.getItem("accessToken")as string
      
    });
    return this.httpClient.delete<T>(url, { headers: headers });
  }
} 



export class RequestParameter{
  controller?: string;
  action?: string;
  queryString?: string;
  headers: HttpHeaders = new HttpHeaders();
  baseUrl?: string;
  fullEndPoint?: string;
}