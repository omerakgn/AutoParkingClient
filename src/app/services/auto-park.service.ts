import { Inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { AutoPark,  } from '../models/auto-park.model';
import {Vehicle} from'../models/vehicle';
import { ParkingSpot } from '../models/parkingSpot';
import { HttpClientService, RequestParameter } from './http-client.service';

@Injectable({
  providedIn: 'root'
})
export class AutoParkService {
  constructor(private httpClient: HttpClientService) { }

  // AutoPark Operations
  getAllAutoParks(): Observable<AutoPark[]> {
    const requestParameter: Partial<RequestParameter> = {
      controller: "autopark",
      action: "my-parking-lots"
    };
    return this.httpClient.get<AutoPark[]>(requestParameter);
  }

  getAutoPark(id: string): Observable<AutoPark> {
    const requestParameter: Partial<RequestParameter> = {
      controller: "autopark",
      action: "getbyid"
    };
    return this.httpClient.get<AutoPark>(requestParameter, id);
  }
  

  createAutoPark(autoPark: AutoPark): Observable<AutoPark> {
    const requestParameter: Partial<RequestParameter> = {
      controller: "autopark",
      action: "create"
    };
    return this.httpClient.post<AutoPark>(requestParameter, autoPark);
  }

  updateAutoPark(id: string, autoPark: AutoPark): Observable<AutoPark> {
    const requestParameter: Partial<RequestParameter> = {
      controller: "autopark",
      action: "update"
    };
    return this.httpClient.put<AutoPark>(requestParameter, autoPark, id);
  }

  deleteAutoPark(id: string): Observable<void> {
    const requestParameter: Partial<RequestParameter> = {
      controller: "autopark",
      action: "delete"
    };
    return this.httpClient.delete<void>(requestParameter, id);
  }

  toggleAutoParkStatus(id: string, autoPark: AutoPark): Observable<AutoPark> {
    const requestParameter: Partial<RequestParameter> = {
      controller: "autopark",
      action: "update"
    };
    return this.httpClient.put<AutoPark>(requestParameter, autoPark, id);
  }

  // Parking Spot Operations
  getParkingSpots(autoParkId: number): Observable<ParkingSpot[]> {
    const requestParameter: Partial<RequestParameter> = {
      controller: "parkingspot",
      action: "getparkingspots"
    };
    return this.httpClient.get<ParkingSpot[]>(requestParameter, autoParkId.toString());
  }


 

 

  handleError(error: any): Observable<never> {
    let errorMessage = 'Bir hata oluştu';
    if (error.error instanceof ErrorEvent) {
      errorMessage = `Hata: ${error.error.message}`;
    } else {
      errorMessage = `Sunucu hatası: ${error.status}\nMesaj: ${error.message}`;
    }
    console.error(errorMessage);
    return throwError(() => errorMessage);
  }
} 