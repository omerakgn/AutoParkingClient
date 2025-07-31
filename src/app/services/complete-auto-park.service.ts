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
        parkingFloors: parseInt(formData.info.parkingFloors),
        totalSpots: parseInt(formData.info.totalSpots),
        availableSpots: parseInt(formData.info.availableSpots),
        
        // YENİ MODEL ALANLARI:
        totalBicycleSpots: parseInt(formData.info.totalBicycleSpots) || 0,
        availableBicycleSpots: parseInt(formData.info.availableBicycleSpots) || 0,
        totalMotorcycleSpots: parseInt(formData.info.totalMotorcycleSpots) || 0,
        availableMotorcycleSpots: parseInt(formData.info.availableMotorcycleSpots) || 0,
        totalTruckSpots: parseInt(formData.info.totalTruckSpots) || 0,
        availableTruckSpots: parseInt(formData.info.availableTruckSpots) || 0,
        totalCarSpots: parseInt(formData.info.totalCarSpots) || 0,
        availableCarSpots: parseInt(formData.info.availableCarSpots) || 0,
        totalElectricCarSpots: parseInt(formData.info.totalElectricCarSpots) || 0,
        availableElectricCarSpots: parseInt(formData.info.availableElectricCarSpots) || 0,
        totalDisabledCarSpots: parseInt(formData.info.totalDisabledCarSpots) || 0,
        availableDisabledCarSpots: parseInt(formData.info.availableDisabledCarSpots) || 0,
        
        isActive: formData.info.isActive,
        hasChargingStation: formData.info.hasChargingStation, 
        hasCarWash: formData.info.hasCarWash,
        hasToilet: formData.info.hasToilet,
        hasDisabledSlot: formData.info.hasDisabledSlot,
        hasSecurity: formData.info.hasSecurity,
        hasMotorcycleSlot: formData.info.hasMotorcycleSlot,
        hasBicycleSlot: formData.info.hasBicycleSlot, 
        isFree: formData.info.isFree,
        hasMosque: formData.info.hasMosque,
        hasTruckSlot: formData.info.hasTruckSlot // YENİ EKLENEN
      }
    };

    // AutoPark bilgilerini JSON string olarak ekle
    formDataToSend.append('autoPark', JSON.stringify(autoParkData));

    // YENİ FİYATLANDIRMA SİSTEMİ - Pricing bilgilerini JSON string olarak ekle
    if (formData.pricing && formData.pricing.length > 0) {
      const pricingData: Pricing[] = formData.pricing.map((p: any) => ({
        spotType: p.spotType, // YENİ: Spot type bazında
        pricePerMinute: parseFloat(p.pricePerMinute) // YENİ: Dakika başına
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

    // YENİ PARKING SPOTS SİSTEMİ - ParkingSpots bilgilerini JSON string olarak ekle
    if (formData.parkingSpots && formData.parkingSpots.length > 0) {
      const parkingSpotsData: Partial<ParkingSpot>[] = formData.parkingSpots.map((spot: any) => ({
        spotNumber: spot.spotNumber,
        floor: parseInt(spot.floor), // YENİ
        spotType: spot.spotType, // YENİ: Spot type enum
        isActive: spot.isActive !== false // YENİ: isOccupied yerine isActive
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
          parkingFloors: parseInt(formData.info.parkingFloors),
          totalSpots: parseInt(formData.info.totalSpots),
          availableSpots: parseInt(formData.info.availableSpots),
          
          // YENİ MODEL ALANLARI:
          totalBicycleSpots: parseInt(formData.info.totalBicycleSpots) || 0,
          availableBicycleSpots: parseInt(formData.info.availableBicycleSpots) || 0,
          totalMotorcycleSpots: parseInt(formData.info.totalMotorcycleSpots) || 0,
          availableMotorcycleSpots: parseInt(formData.info.availableMotorcycleSpots) || 0,
          totalTruckSpots: parseInt(formData.info.totalTruckSpots) || 0,
          availableTruckSpots: parseInt(formData.info.availableTruckSpots) || 0,
          totalCarSpots: parseInt(formData.info.totalCarSpots) || 0,
          availableCarSpots: parseInt(formData.info.availableCarSpots) || 0,
          totalElectricCarSpots: parseInt(formData.info.totalElectricCarSpots) || 0,
          availableElectricCarSpots: parseInt(formData.info.availableElectricCarSpots) || 0,
          totalDisabledCarSpots: parseInt(formData.info.totalDisabledCarSpots) || 0,
          availableDisabledCarSpots: parseInt(formData.info.availableDisabledCarSpots) || 0,
          
          isActive: formData.info.isActive,
          hasChargingStation: formData.info.hasChargingStation,
          hasCarWash: formData.info.hasCarWash,
          hasToilet: formData.info.hasToilet,
          hasDisabledSlot: formData.info.hasDisabledSlot,
          hasSecurity: formData.info.hasSecurity,
          hasMotorcycleSlot: formData.info.hasMotorcycleSlot,
          hasBicycleSlot: formData.info.hasBicycleSlot,
          isFree: formData.info.isFree,
          hasMosque: formData.info.hasMosque,
          hasTruckSlot: formData.info.hasTruckSlot // YENİ EKLENEN
        }
      },
      // YENİ FİYATLANDIRMA SİSTEMİ
      pricing: formData.pricing?.map((p: any) => ({
        spotType: p.spotType, // YENİ: fromHour, toHour yerine
        pricePerMinute: parseFloat(p.pricePerMinute) // YENİ: price yerine
      })) || [],
      workers: formData.workers?.map((w: any) => ({
        name: w.name,
        surname: w.surname,
        phoneNumber: w.phoneNumber,
        identityDocument: w.documentFile
      })) || [],
      // YENİ PARKING SPOTS SİSTEMİ
      parkingSpots: formData.parkingSpots?.map((spot: any) => ({
        spotNumber: spot.spotNumber,
        floor: parseInt(spot.floor), // YENİ
        spotType: spot.spotType, // YENİ
        isActive: spot.isActive !== false // YENİ: isOccupied yerine isActive
      })) || []
    };

    return this.httpClientService.post<CompleteAutoParkResponse>({
      controller: 'autopark',
      action: 'create-complete'
    }, completeData as any);
  }
}