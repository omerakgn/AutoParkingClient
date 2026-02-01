import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClientService, RequestParameter } from './http-client.service';
import { ParkingSpot } from '../models/parkingSpot';
import { UpdateParkingSpotRequest } from '../models/requests/update-parkingspot-request.model';
import { RentalTime } from '../models/rentalTime';


@Injectable({
  providedIn: 'root'
})
export class ParkingSpotService {

  constructor(private httpClientService: HttpClientService) { }

  // Belirli otoparka ait tüm parking spotları getir
  getParkingSpotsByAutoParkId(autoParkId: string): Observable<ParkingSpot[]> {
    const requestParameter: Partial<RequestParameter> = {
      controller: 'worker',
      action: `${autoParkId}/get-parkingspots`
    };

    return this.httpClientService.get<ParkingSpot[]>(requestParameter);
  }

  // Belirli parking spot detayını getir
  getParkingSpotDetails(autoParkId: string, spotId: string): Observable<ParkingSpot> {
    const requestParameter: Partial<RequestParameter> = {
      controller: 'worker',
      action: `${autoParkId}/${spotId}/get-parkingspots-details`
    };

    return this.httpClientService.get<ParkingSpot>(requestParameter);
  }

    updateParkingSpot(autoparkId: string, spotId:string,updateData: Partial<UpdateParkingSpotRequest>): Observable<any> {
      const requestParameter: Partial<RequestParameter> = {
        controller: 'worker',
        action: `${autoparkId}/${spotId}/update-parkingspot`
      }
      return this.httpClientService.put<UpdateParkingSpotRequest>(requestParameter, updateData);
    }

    toggleParkingSpotStatus(
    autoParkId: string, 
    spotId: string, 
    isActive: boolean,
    token: string
  ): Observable<any> {
  
    const requestParameter: Partial<RequestParameter> = {
      controller: 'parkingspot',
      action: `${autoParkId}/${spotId}/toggle-spot-status`
    };
    return this.httpClientService.put(
      requestParameter,
      { isActive },
    );
  }

  /**
   * Aktif kiralama kaydını siler
   */
  deleteCurrentRental(autoParkId: string, spotId: string): Observable<any> {
     const requestParameter: Partial<RequestParameter> = {
      controller: 'parkingspot',
      action: `${autoParkId}/${spotId}/delete-rental`
     };
    return this.httpClientService.delete(
      requestParameter
      
    );
  }

  /**
   * Yeni kiralama kaydı oluşturur
   */
  createRentalByWorker(
    autoParkId: string, 
    spotId: string, 
    rental: RentalTime
  ): Observable<any> {

    const requestParameter: Partial<RequestParameter> = {
      controller: 'parkingspot',
      action: `${autoParkId}/${spotId}/create-rental-by-worker`
     };

    return this.httpClientService.post(
     requestParameter,
      rental
    );
  }
  // Parking spot durumunu güncelle (bonus - eğer böyle bir endpoint varsa)
  // updateParkingSpotStatus(autoParkId: string, spotId: string, updateData: Partial<ParkingSpot>): Observable<ParkingSpot> {
  //   const requestParameter: Partial<RequestParameter> = {
  //     controller: 'parkingspot',
  //     action: `${autoParkId}/${spotId}/update-status`
  //   };

  //   return this.httpClientService.put<ParkingSpot>(requestParameter, updateData);
  // }

  // Yeni parking spot oluştur (bonus - eğer böyle bir endpoint varsa)
  createParkingSpot(autoParkId: string, spotData: Partial<ParkingSpot>): Observable<ParkingSpot> {
    const requestParameter: Partial<RequestParameter> = {
      controller: 'parkingspot',
      action: `${autoParkId}/create-spot`
    };

    return this.httpClientService.post<ParkingSpot>(requestParameter, spotData);
  }

  // Parking spot sil (bonus - eğer böyle bir endpoint varsa)
  deleteParkingSpot(autoParkId: string, spotId: string): Observable<any> {
    const requestParameter: Partial<RequestParameter> = {
      controller: 'parkingspot',
      action: `${autoParkId}/delete-spot`
    };

    return this.httpClientService.delete(requestParameter, spotId);
  }
}