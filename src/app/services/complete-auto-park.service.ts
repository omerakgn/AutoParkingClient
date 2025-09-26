// complete-auto-park.service.ts - Worker pattern ile tamamen aynı

import { Injectable } from '@angular/core';
import { CompleteAutoParkResponse } from '../models/responses/complete-autopark-response.model';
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
    const completeData = this.prepareCompleteAutoParkData(formData);
    
    return this.httpClientService.post<CompleteAutoParkResponse>({
      controller: 'autopark',
      action: 'create-complete'
    }, completeData as any);
  }

  // Worker pattern ile tamamen aynı
  private prepareCompleteAutoParkData(formData: any): FormData {
    const formDataToSend = new FormData();
    
    console.log('🔍 Service: Worker pattern ile aynı gönderim');
    
    // Veriyi al
    let autoParkInfo: any;
    let parkingLotImages: File[] = [];
    let pricing: any[] = [];
    let workers: any[] = [];
    let parkingSpots: any[] = [];

    if (formData.autopark) {
      autoParkInfo = formData.autopark.info;
      parkingLotImages = formData.parkingLotImages || [];
      pricing = formData.pricing || [];
      workers = formData.workers || [];
      parkingSpots = formData.parkingSpots || [];
    } else {
      autoParkInfo = formData.info;
      parkingLotImages = formData.parkingLotImages || [];
      pricing = formData.pricing || [];
      workers = formData.workers || [];
      parkingSpots = formData.parkingSpots || [];
    }

    console.log('🔍 Service: Data kontrol:');
    console.log('   📄 autoParkInfo:', !!autoParkInfo);
    console.log('   📁 parkingLotImages:', parkingLotImages.length, 'dosya');
    console.log('   📄 pricing:', pricing.length);
    console.log('   📄 workers:', workers.length);
    console.log('   📄 parkingSpots:', parkingSpots.length);

    // 1. AutoPark JSON (sadece info)
    const autoParkData = {
      info: autoParkInfo
    };
    formDataToSend.append('autoPark', JSON.stringify(autoParkData));
    console.log('✅ Service: autoPark JSON eklendi');

    // 2. Parking Images - Worker pattern ile tamamen aynı (numaralı key'ler)
    if (parkingLotImages && parkingLotImages.length > 0) {
      console.log('✅ Service: ParkingLot Images ekleniyor (worker pattern - numaralı):', parkingLotImages.length);
      
      // Worker pattern ile tamamen aynı: her dosya ayrı numaralı key
      parkingLotImages.forEach((image: File, index: number) => {
        if (image && image instanceof File) {
          // Worker pattern gibi: parkingLotImage_0, parkingLotImage_1, parkingLotImage_2
          const imageKey = `parkingLotImage_${index}`;
          formDataToSend.append(imageKey, image, image.name);
          console.log(`✅ Service: ${imageKey} -> ${image.name} (${image.size} bytes)`);
        } else {
          console.log(`❌ Service: parkingLotImage_${index} File değil:`, typeof image);
        }
      });
    } else {
      console.log('ℹ️ Service: parkingLotImages yok');
    }

    // 3. Pricing JSON
    if (pricing && pricing.length > 0) {
      const pricingData: Pricing[] = pricing.map((p: any) => ({
        spotType: p.spotType,
        pricePerMinute: parseFloat(p.pricePerMinute)
      }));
      formDataToSend.append('pricing', JSON.stringify(pricingData));
      console.log(`✅ Service: pricing eklendi: ${pricingData.length} item`);
    } else {
      formDataToSend.append('pricing', '[]');
    }

    // 4. Workers JSON + Files (mevcut worker pattern - aynı)
    if (workers && workers.length > 0) {
      const workersInfo: any[] = [];
      
      workers.forEach((worker: any, index: number) => {
        workersInfo.push({
          name: worker.name,
          surname: worker.surname,
          email: worker.email,
          phoneNumber: worker.phoneNumber
        });

        if (worker.documentFile && worker.documentFile instanceof File) {
          const workerFileKey = `workerDocument_${index}`;
          formDataToSend.append(workerFileKey, worker.documentFile, worker.documentFile.name);
          console.log(`✅ Service: ${workerFileKey} -> ${worker.documentFile.name}`);
        }
      });

      formDataToSend.append('workers', JSON.stringify(workersInfo));
      console.log(`✅ Service: workers JSON: ${workersInfo.length} worker`);
    } else {
      formDataToSend.append('workers', '[]');
    }

    // 5. ParkingSpots JSON
    if (parkingSpots && parkingSpots.length > 0) {
      const parkingSpotsData: Partial<ParkingSpot>[] = parkingSpots.map((spot: any) => ({
        spotNumber: spot.spotNumber,
        floor: parseInt(spot.floor),
        spotType: spot.spotType,
        isActive: spot.isActive !== false
      }));
      formDataToSend.append('parkingSpots', JSON.stringify(parkingSpotsData));
      console.log(`✅ Service: parkingSpots eklendi: ${parkingSpotsData.length} spot`);
    } else {
      formDataToSend.append('parkingSpots', '[]');
    }

    // Final debug
    console.log('🎯 Service: WORKER PATTERN FormData:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    let hasAutoPark = false;
    let parkingImageCount = 0;
    let workerDocumentCount = 0;
    
    for (let pair of formDataToSend.entries()) {
      if (pair[0] === 'autoPark') hasAutoPark = true;
      if (pair[0].startsWith('parkingLotImage_')) parkingImageCount++;
      if (pair[0].startsWith('workerDocument_')) workerDocumentCount++;
      
      if (pair[1] instanceof File) {
        console.log(`📁 ${pair[0]}: File(${pair[1].name}, ${pair[1].size} bytes)`);
      } else {
        const value = String(pair[1]);
        const preview = value.length > 50 ? value.substring(0, 50) + '...' : value;
        console.log(`📄 ${pair[0]}: ${preview}`);
      }
    }
    
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    
    console.log('📋 Worker Pattern Uyumluluk:');
    console.log(`   ✅ autoPark JSON: ${hasAutoPark ? 'VAR' : 'YOK'}`);
    console.log(`   ✅ parkingLotImage_X Files: ${parkingImageCount} adet`);
    console.log(`   ✅ pricing JSON: VAR`);
    console.log(`   ✅ workers JSON: VAR`);
    console.log(`   ✅ parkingSpots JSON: VAR`);
    console.log(`   ✅ workerDocument_X Files: ${workerDocumentCount} adet`);
    console.log('   🎯 Worker pattern ile %100 aynı!');

    return formDataToSend;
  }

  updateCompleteAutoPark(id: string, formData: any): Observable<CompleteAutoParkResponse> {
  const completeData = this.prepareCompleteAutoParkUpdateData(id, formData);
  
  console.log("COMPLETE DATA :", formData);
  return this.httpClientService.put<CompleteAutoParkResponse>({
    controller: 'autopark',
    action: 'update-complete'
  }, completeData as any, id);
}

private prepareCompleteAutoParkUpdateData(id: string, formData: any): FormData {
  const formDataToSend = new FormData();
  
  formDataToSend.append('id', id);
  
  let autoParkInfo: any;
  let parkingLotImages: File[] = [];
  let existingImages: any[] = [];
  let pricing: any[] = [];
  let workers: any[] = [];
  let parkingSpots: any[] = [];

  if (formData.autopark) {
    autoParkInfo = formData.autopark.info;
    parkingLotImages = formData.parkingLotImages || [];
    existingImages = formData.existingImages || [];
    pricing = formData.pricing || [];
    workers = formData.workers || [];
    parkingSpots = formData.parkingSpots || [];
  }

  const autoParkData = { info: autoParkInfo };
  formDataToSend.append('autoPark', JSON.stringify(autoParkData));
  formDataToSend.append('existingImages', JSON.stringify(existingImages));

  if (parkingLotImages && parkingLotImages.length > 0) {
    parkingLotImages.forEach((image: File, index: number) => {
      if (image && image instanceof File) {
        const imageKey = `parkingLotImage_${index}`;
        formDataToSend.append(imageKey, image, image.name);
      }
    });
  }

  if (pricing && pricing.length > 0) {
    const pricingData = pricing.map((p: any) => ({
      id: p.id || null,
      spotType: p.spotType,
      pricePerMinute: parseFloat(p.pricePerMinute)
    }));
    formDataToSend.append('pricing', JSON.stringify(pricingData));
  } else {
    formDataToSend.append('pricing', '[]');
  }

  if (workers && workers.length > 0) {
    const workersInfo: any[] = [];
    
    workers.forEach((worker: any, index: number) => {
      workersInfo.push({
        id: worker.id || null,
        name: worker.name,
        surname: worker.surname,
        email: worker.email,
        phoneNumber: worker.phoneNumber,
        existingDocumentUrl: worker.existingDocumentUrl || null
      });

      if (worker.documentFile && worker.documentFile instanceof File) {
        const workerFileKey = `workerDocument_${index}`;
        formDataToSend.append(workerFileKey, worker.documentFile, worker.documentFile.name);
      }
    });

    formDataToSend.append('workers', JSON.stringify(workersInfo));
  } else {
    formDataToSend.append('workers', '[]');
  }

  if (parkingSpots && parkingSpots.length > 0) {
    const parkingSpotsData = parkingSpots.map((spot: any) => ({
      id: spot.id || null,
      spotNumber: spot.spotNumber,
      floor: parseInt(spot.floor),
      spotType: spot.spotType,
      isActive: spot.isActive !== false
    }));
    formDataToSend.append('parkingSpots', JSON.stringify(parkingSpotsData));
  } else {
    formDataToSend.append('parkingSpots', '[]');
  }

  return formDataToSend;
}
getCompleteAutoPark(id: string): Observable<any> {
    return this.httpClientService.get({
      controller: 'autopark',
      action: 'get-complete'
    },id);
}

}