// complete-auto-park.service.ts - Worker pattern ile tamamen aynı

import { Injectable } from '@angular/core';
import { CompleteAutoParkResponse } from '../models/responses/complete-autopark-response.model';
import { identity, Observable } from 'rxjs';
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


    // 1. AutoPark JSON (sadece info)
    const autoParkData = {
      info: autoParkInfo
    };
    formDataToSend.append('autoPark', JSON.stringify(autoParkData));

    // 2. Parking Images - Worker pattern ile tamamen aynı (numaralı key'ler)
    if (parkingLotImages && parkingLotImages.length > 0) {
    
      
      // Worker pattern ile tamamen aynı: her dosya ayrı numaralı key
      parkingLotImages.forEach((image: File, index: number) => {
        if (image && image instanceof File) {
          // Worker pattern gibi: parkingLotImage_0, parkingLotImage_1, parkingLotImage_2
          const imageKey = `parkingLotImage_${index}`;
          formDataToSend.append(imageKey, image, image.name);
        
        } else {
       
        }
      });
    } else {
    
    }

    // 3. Pricing JSON
    if (pricing && pricing.length > 0) {
      const pricingData: Pricing[] = pricing.map((p: any) => ({
        spotType: p.spotType,
        pricePerMinute: parseFloat(p.pricePerMinute)
      }));
      formDataToSend.append('pricing', JSON.stringify(pricingData));
     
    } else {
      formDataToSend.append('pricing', '[]');
    }

    // 4. Workers JSON + Files (mevcut worker pattern - aynı)
    if (workers && workers.length > 0) {
      const workersInfo: any[] = [];
      
      workers.forEach((worker: any, index: number) => {
        // Worker bilgilerini ekle
        workersInfo.push({
          id: worker.id || null,
          name: worker.name,
          surname: worker.surname,
          email: worker.email,
          phoneNumber: worker.phoneNumber,
          identityDocument: worker.identityDocument || null // ✅ Mevcut belge
        });

        // ✅ Yeni dosya varsa ekle
        const workerDoc = formData.workerDocuments?.[index];
        if (workerDoc && workerDoc instanceof File) {
          const workerFileKey = `workerDocument_${index}`;
          formDataToSend.append(workerFileKey, workerDoc, workerDoc.name);

        } else {
  
        }
      });

      formDataToSend.append('workers', JSON.stringify(workersInfo));
    
      
      // Debug: Worker bilgilerini yazdır
      workersInfo.forEach((w, i) => {
       
      });
    } 
    else {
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
 
    } else {
      formDataToSend.append('parkingSpots', '[]');
    }

    // Final debug

    let hasAutoPark = false;
    let parkingImageCount = 0;
    let workerDocumentCount = 0;
    
    for (let pair of formDataToSend.entries()) {
      if (pair[0] === 'autoPark') hasAutoPark = true;
      if (pair[0].startsWith('parkingLotImage_')) parkingImageCount++;
      if (pair[0].startsWith('workerDocument_')) workerDocumentCount++;
      
      if (pair[1] instanceof File) {
      } else {
        const value = String(pair[1]);
        const preview = value.length > 50 ? value.substring(0, 50) + '...' : value;
     
      }
    }
    
  

    return formDataToSend;
  }

updateCompleteAutoPark(id: string, formData: any): Observable<CompleteAutoParkResponse> {

  
  // ✅ Workers ve dosyaları logla
  if (formData.workers) {
  
    formData.workers.forEach((w: any, i: number) => {

    });
  }
  
  if (formData.workerDocuments) {
 
    formData.workerDocuments.forEach((f: any, i: number) => {

    });
  }
  
  const completeData = this.prepareCompleteAutoParkUpdateData(id, formData);
  
  return this.httpClientService.put<CompleteAutoParkResponse>({
    controller: 'autopark',
    action: 'update-complete'
  }, completeData as any, id);
}

private prepareCompleteAutoParkUpdateData(id: string, formData: any): FormData {
  const formDataToSend = new FormData();
  

  
  formDataToSend.append('id', id);
  
  // Veriyi al
  let autoParkInfo: any;
  let parkingLotImages: File[] = [];
  let existingImages: any[] = [];
  let pricing: any[] = [];
  let workers: any[] = [];
  let workerDocuments: (File | null)[] = [];
  let parkingSpots: any[] = [];

  if (formData.autopark) {
    autoParkInfo = formData.autopark.info;
    parkingLotImages = formData.parkingLotImages || [];
    existingImages = formData.existingImageIds || [];
    pricing = formData.pricing || [];
    workers = formData.workers || [];
    workerDocuments = formData.workerDocuments || []; // ✅ BU ÇOK ÖNEMLİ!
    parkingSpots = formData.parkingSpots || [];
  }

 

  // 1. AutoPark JSON
  const autoParkData = { info: autoParkInfo };
  formDataToSend.append('autoPark', JSON.stringify(autoParkData));
  formDataToSend.append('existingImages', JSON.stringify(existingImages));

  // 2. Parking Lot Images
  if (parkingLotImages && parkingLotImages.length > 0) {
    parkingLotImages.forEach((image: File, index: number) => {
      if (image && image instanceof File) {
        const imageKey = `parkingLotImage_${index}`;
        formDataToSend.append(imageKey, image, image.name);
       
      }
    });
  }

  // 3. Pricing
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

  // 4. ✅ WORKERS + DOCUMENTS - DÜZELTİLMİŞ!
  if (workers && workers.length > 0) {
    const workersInfo: any[] = [];
    
    
    workers.forEach((worker: any, index: number) => {
      // Worker bilgilerini hazırla
      const workerInfo = {
        id: worker.id || null,
        name: worker.name,
        surname: worker.surname,
        email: worker.email,
        phoneNumber: worker.phoneNumber,
        identityDocument: worker.identityDocument || null
      };
      
      workersInfo.push(workerInfo);
      
      
      // ✅ YENİ DOSYA KONTROLÜ - DÜZELTİLMİŞ!
      const workerDoc = workerDocuments[index];
      
      if (workerDoc && workerDoc instanceof File) {
        const workerFileKey = `workerDocument_${index}`;
        formDataToSend.append(workerFileKey, workerDoc, workerDoc.name);
        
      } else {
       
      }
    });

    formDataToSend.append('workers', JSON.stringify(workersInfo));
   
  } else {
    formDataToSend.append('workers', '[]');
  }

  // 5. ParkingSpots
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

  // ✅ FINAL DEBUG - FormData İçeriğini Logla

  
  let workerDocCount = 0;
  for (let pair of formDataToSend.entries()) {
    if (pair[0].startsWith('workerDocument_')) {
      workerDocCount++;
      const file = pair[1] as File;
      
    } else if (pair[1] instanceof File) {
     
    } else {
      const value = String(pair[1]);
      const preview = value.length > 100 ? value.substring(0, 100) + '...' : value;
      
    }
  }
  


  return formDataToSend;
}
getCompleteAutoPark(id: string): Observable<any> {
    return this.httpClientService.get({
      controller: 'autopark',
      action: 'get-complete'
    },id);
}


public deleteCompleteAutoPark(id: string): Observable<any> {
  return this.httpClientService.delete({
    controller: 'autopark',
    action: 'delete-complete'
  }, id);
}
}