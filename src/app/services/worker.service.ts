import { Injectable } from '@angular/core';
import { HttpClientService, RequestParameter } from './http-client.service';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class WorkerService {

  constructor(private httpClientService: HttpClientService) { }


  getAutoParkIdByWorkerId(workerId: string): Observable<any> {
      const requestParameter: Partial<RequestParameter> = {
        controller: 'worker',
        action: `${workerId}/autopark`
      };

      return this.httpClientService.get<any>(requestParameter);
    }
}
