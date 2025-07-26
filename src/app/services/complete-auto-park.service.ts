import { Injectable } from '@angular/core';
import { CompleteAutoParkResponse } from '../models/responses/complete-autopark-response.model';
import { CompleteAutoParkRequest } from '../models/requests/complete-autopark-request.model';
import { Observable } from 'rxjs';
import { ParkingSpot } from '../models/parkingSpot';
import { Pricing } from '../models/pricing';
import { AutoPark } from '../models/auto-park.model';
import { HttpClientService } from './http-client.service';

@Injectable({
  providedIn: 'root'
})
export class CompleteAutoParkService {

  constructor(private httpClientService: HttpClientService) { }

  createCompleteAutoPark(formData: any): Observable<CompleteAutoParkResponse> {
    // Form verilerini backend'in beklediği formata dönüştür
    const completeData = this.prepareCompleteAutoParkData(formData);
    
    return this.httpClientService.post<CompleteAutoParkResponse>({
      controller: 'autopark',
      action: 'create-complete'
    }, completeData as any);
  }

  private prepareCompleteAutoParkData(formData: any): FormData {
    const formDataToSend = new FormData();
    
    // AutoPark bilgilerini JSON olarak ekle
    const autoParkData: AutoPark = {
  info: {
    name: formData.info.name,
    address: formData.info.address,
    latitude: formData.info.latitude,
    longitude: formData.info.longitude,
    totalSpots: parseInt(formData.info.totalSpots),
    availableSpots: parseInt(formData.info.availableSpots),
    isActive: formData.info.isActive,
    hasChargingStation: formData.info.hasChargingStation,  // Düzelt
    hasCarWash: formData.info.hasCarWash,
    hasToilet: formData.info.hasToilet,
    hasDisabledParking: formData.info.hasDisabledParking,
    hasSecurity: formData.info.hasSecurity,
    hasMotorcycleSlot: formData.info.hasMotorcycleSlot,
    hasBicycleParking: formData.info.hasBicycleParking,  // Düzelt
    isFree: formData.info.isFree
  }
};

    // AutoPark bilgilerini JSON string olarak ekle
    formDataToSend.append('autoPark', JSON.stringify(autoParkData));

    // Pricing bilgilerini JSON string olarak ekle
    if (formData.pricing && formData.pricing.length > 0) {
      const pricingData: Pricing[] = formData.pricing.map((p: any) => ({
        fromHour: p.fromHour,
        toHour: p.toHour,
        price: parseFloat(p.price)
      }));
      formDataToSend.append('pricing', JSON.stringify(pricingData));
    }

    // Worker bilgilerini ve dosyalarını ekle
    if (formData.workers && formData.workers.length > 0) {
      const workersInfo: any[] = [];
      
      formData.workers.forEach((worker: any, index: number) => {
        // Worker bilgilerini JSON array'e ekle
        workersInfo.push({
          name: worker.name,
          surname: worker.surname,
          phoneNumber: worker.phoneNumber
        });

        // Worker dosyasını FormData'ya ekle
        if (worker.documentFile) {
          formDataToSend.append(`workerDocument_${index}`, worker.documentFile, worker.documentFile.name);
        }
      });

      formDataToSend.append('workers', JSON.stringify(workersInfo));
    }

    // ParkingSpots bilgilerini JSON string olarak ekle
    if (formData.parkingSpots && formData.parkingSpots.length > 0) {
      const parkingSpotsData: Partial<ParkingSpot>[] = formData.parkingSpots.map((spot: any) => ({
        spotNumber: spot.spotNumber,
        isOccupied: spot.isOccupied || false,
        isCharcingStation: spot.isCharcingStation || false,
        isDisabledParking: spot.isDisabledParking || false
      }));
      formDataToSend.append('parkingSpots', JSON.stringify(parkingSpotsData));
    }

    return formDataToSend;
  }

  // Alternatif: Sadece JSON gönderimi (dosya yoksa)
  createCompleteAutoParkJson(formData: any): Observable<CompleteAutoParkResponse> {
    const completeData: CompleteAutoParkRequest = {
      autoPark: {
        info: {
          name: formData.info.name,
          address: formData.info.address,
          latitude: formData.info.latitude,
          longitude: formData.info.longitude,
          totalSpots: parseInt(formData.info.totalSpots),
          availableSpots: parseInt(formData.info.availableSpots),
          isActive: formData.info.isActive,
          hasChargingStation: formData.info.hasChargingStation,
          hasCarWash: formData.info.hasCarWash,
          hasToilet: formData.info.hasToilet,
          hasDisabledParking: formData.info.hasDisabledParking,
          hasSecurity: formData.info.hasSecurity,
          hasMotorcycleSlot: formData.info.hasMotorcycleSlot,
          hasBicycleParking: formData.info.hasBicycleParking,
          isFree: formData.info.isFree
        }
      },
      pricing: formData.pricing?.map((p: any) => ({
        fromHour: p.fromHour,
        toHour: p.toHour,
        price: parseFloat(p.price)
      })) || [],
      workers: formData.workers?.map((w: any) => ({
        name: w.name,
        surname: w.surname,
        phoneNumber: w.phoneNumber,
        identityDocument: w.documentFile
      })) || [],
      parkingSpots: formData.parkingSpots?.map((spot: any) => ({
        spotNumber: spot.spotNumber,
        isOccupied: spot.isOccupied || false,
        autoParkId: '', // Backend'de set edilecek
        isCharcingStation: spot.isCharcingStation || false,
        isDisabledParking: spot.isDisabledParking || false
      })) || []
    };

    return this.httpClientService.post<CompleteAutoParkResponse>({
      controller: 'autopark',
      action: 'create-complete'
    }, completeData as any);
  }
}