import { Injectable, Inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class HttpClientService {
  constructor(private httpClient: HttpClient, @Inject("baseUrl") private baseUrl: string) { }

  private url(requestParameter: Partial<RequestParameter>): string {
    const base = requestParameter.baseUrl ? requestParameter.baseUrl : this.baseUrl;
    const controller = requestParameter.controller ? `/${requestParameter.controller}` : '';
    const action = requestParameter.action ? `/${requestParameter.action}` : '';
    // Örn: https://api.../controller/action
    return `${base}${controller}${action}`;
  }

  private defaultJsonHeaders(): HttpHeaders {
    return new HttpHeaders({ 'Content-Type': 'application/json' });
  }

  /**
   * NOT: Authorization header INTERCEPTOR tarafından eklenecek.
   * Burada localStorage'tan token okumuyoruz.
   */
  get<T>(requestParameter: Partial<RequestParameter>, id?: string): Observable<T> {
    let url = this.url(requestParameter);

    if (requestParameter.queryString) {
      url += `?${requestParameter.queryString}`;
    }

    if (id != null) {
      url = `${url}/${id}`;
    }

    let headers = requestParameter.headers || this.defaultJsonHeaders();

    return this.httpClient.get<T>(url, { headers });
  }

  post<T>(requestParameter: Partial<RequestParameter>, body: Partial<T>): Observable<T> {
    let url = requestParameter.fullEndPoint ? requestParameter.fullEndPoint : this.url(requestParameter);

    let headers = requestParameter.headers;

    if (body instanceof FormData) {
      // FormData -> tarayıcı content-type ekler, biz kaldırıyoruz
      headers = headers?.delete('Content-Type') || new HttpHeaders();
    } else {
      headers = headers || this.defaultJsonHeaders();
    }

    return this.httpClient.post<T>(url, body as any, { headers });
  }

  put<T>(requestParameter: Partial<RequestParameter>, body: Partial<T>, id?: string): Observable<T> {
    let url = requestParameter.fullEndPoint
      ? requestParameter.fullEndPoint
      : id == null
        ? this.url(requestParameter)
        : `${this.url(requestParameter)}/${id}`;

    let headers = requestParameter.headers;

    if (body instanceof FormData) {
      headers = headers?.delete('Content-Type') || new HttpHeaders();
    } else {
      headers = headers || this.defaultJsonHeaders();
    }

    return this.httpClient.put<T>(url, body as any, { headers });
  }

  delete<T>(requestParameter: Partial<RequestParameter>, id?: string): Observable<T> {
    let url = requestParameter.fullEndPoint
      ? requestParameter.fullEndPoint
      : id == null
        ? this.url(requestParameter)
        : `${this.url(requestParameter)}/${id}`;

    let headers = requestParameter.headers || this.defaultJsonHeaders();

    return this.httpClient.delete<T>(url, { headers });
  }
}

export class RequestParameter {
  controller?: string;
  action?: string;
  queryString?: string;
  headers: HttpHeaders = new HttpHeaders();
  baseUrl?: string;
  fullEndPoint?: string;
}
