// basic-info-step.component.ts - LocationPicker'a direkt veri gönderen KESIN çözüm

import { Component, Input, Output, EventEmitter, ViewChild, OnInit, SimpleChanges, OnChanges, ChangeDetectorRef, AfterViewInit } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { LocationPickerComponent } from '../../../location-picker/location-picker.component';

@Component({
  selector: 'app-basic-info-step',
  templateUrl: './basic-info-step.component.html',
  styleUrls: ['./basic-info-step.component.css'],
  standalone: false
})
export class BasicInfoStepComponent implements OnInit, OnChanges, AfterViewInit {
  @Input() formGroup!: FormGroup;
  @Input() photos: any[] = [];
  @Input() currentLatitude: number | null = null;  
  @Input() currentLongitude: number | null = null; 
  @Output() locationSelected = new EventEmitter<any>();
  @Output() locationConfirmed = new EventEmitter<any>();
  @Output() locationError = new EventEmitter<any>();
  @Output() parkingLotImagesReordered = new EventEmitter<File[]>();
  
  @Output() photosChanged = new EventEmitter<any[]>();
  @Output() photoUploaded = new EventEmitter<any>();
  @Output() photoRemoved = new EventEmitter<number>();
  @Output() mainPhotoChanged = new EventEmitter<number>();
  @Output() photosReordered = new EventEmitter<any[]>();

 @ViewChild('locationPicker') locationPickerComponent!: LocationPickerComponent;

  
  parseFloat = parseFloat;
  
  // Photo upload için state - DÜZELTME: Ana component'ten veri alacağız
  selectedImageFiles: File[] = [];
 

  constructor(private cdr: ChangeDetectorRef){
    
  }

  ngAfterViewInit(): void {

}

  // ✅ KESIN ÇÖZÜM: LocationPicker'a direkt veri gönderme metodu
  private sendLocationDataToLocationPicker(): void {
  const lat = this.formGroup.get('latitude')?.value;
  const lng = this.formGroup.get('longitude')?.value;
  
  if (lat && lng) {   
    if (this.locationPickerComponent) {      
      if (typeof google === 'undefined') {  
        return;
      }
      try {

        this.locationPickerComponent.selectedLocation = {
          latitude: parseFloat(lat),
          longitude: parseFloat(lng)
        };
        
        
        this.locationPickerComponent.updateSelectedLocationInfo(
          parseFloat(lat), 
          parseFloat(lng)
        );
     
      } catch (error) {
     
      }
    } else {

    }
  } else {
   
  }
}

  public checkAndRestoreLocationMarker(): void {
   
    
    // ✅ KESIN ÇÖZÜM: Direkt veri gönder
    this.sendLocationDataToLocationPicker();
  }

  ngOnInit(): void {

  
    this.loadExistingPhotos();
    this.loadExistingLocation();
  }
  
  ngOnChanges(changes: SimpleChanges): void {

    
    if (changes['photos'] && changes['photos'].currentValue) {

      this.photos = [...changes['photos'].currentValue];
      this.selectedImageFiles = this.photos.map(photo => photo.file).filter(file => file);
    }
    
    if ((changes['currentLatitude'] || changes['currentLongitude']) && 
        this.currentLatitude && this.currentLongitude) {

      
      // Change detection'ı zorla
      this.cdr.detectChanges();
      
      // ✅ KESIN ÇÖZÜM: LocationPicker'a direkt veri gönder
      setTimeout(() => {
        if (this.locationPickerComponent) {
       
          
          this.locationPickerComponent.selectedLocation = {
            latitude: this.currentLatitude!,
            longitude: this.currentLongitude!
          };
          
          this.locationPickerComponent.updateSelectedLocationInfo(
            this.currentLatitude!, 
            this.currentLongitude!
          );
          
          // Location picker'da da change detection zorla
          this.cdr.detectChanges();
          
        
        }
      }, 100);
    }
  }

  private updateLocationInfo(): void {
    if (this.locationPickerComponent && this.currentLatitude && this.currentLongitude) {
      // Location picker'ın kendi metodunu çağır
      this.locationPickerComponent.updateSelectedLocationInfo(
        this.currentLatitude, 
        this.currentLongitude
      );
    }
  }

  // ============================================
  // YENİ METODLAR - MEVCUT VERİLERİ YÜKLEME
  // ============================================

  private loadExistingPhotos(): void {
    // Ana component'teki fotoğraf verilerini kontrol et
    // Eğer ana component'te photos var ise buraya yükle
 
    
    // Bu method parent component'ten çağrılacak şekilde ayarlanmalı
    // Şimdilik boş array ile başlayalım
    if (!this.photos || this.photos.length === 0) {
      this.photos = [];
    
    }
  }

  private loadExistingLocation(): void {
    // Form'dan mevcut konum verilerini al
    const currentLat = this.formGroup.get('latitude')?.value;
    const currentLng = this.formGroup.get('longitude')?.value;
    
    if (currentLat && currentLng) {
    
      
      // ✅ KESIN ÇÖZÜM: LocationPicker'a mevcut konumu bildir
      setTimeout(() => {
        if (this.locationPickerComponent) {
          // Mevcut konumu location picker'a set et
          this.locationPickerComponent.selectedLocation = {
            latitude: parseFloat(currentLat),
            longitude: parseFloat(currentLng)
          };
          
          // updateSelectedLocationInfo'yu çağır
          this.locationPickerComponent.updateSelectedLocationInfo(
            parseFloat(currentLat),
            parseFloat(currentLng)
          );
        }
      }, 500);
    }
  }

  // ============================================
  // KONUM METODLARI - FORM SYNC İLE GÜNCELLENDİ
  // ============================================

  onLocationSelected(event: any): void {
    
    
    // ✅ DÜZELTME: undefined/null kontrolü ekle
    if (event && event.latitude && event.longitude) {
      // Form'u güncelle
      this.updateLocationInForm(event);
      
      // Parent component'e bildir
      this.locationSelected.emit(event);
    } else {
   
      // Form'u temizle
      this.clearLocationInForm();
      
      // Parent component'e bildir
      this.locationSelected.emit(null);
    }
  }

  onLocationConfirmed(event: any): void {

    
    // ✅ DÜZELTME: undefined/null kontrolü ekle
    if (event && event.latitude && event.longitude) {
      // Form'u güncelle
      this.updateLocationInForm(event);
      
      // Parent component'e bildir
      this.locationConfirmed.emit(event);
    } else {

      
      // Form'u temizle
      this.clearLocationInForm();
      
      // Parent component'e bildir
      this.locationConfirmed.emit(null);
    }
  }

  onLocationError(event: any): void {
 
    this.locationError.emit(event);
  }

  private clearLocationInForm(): void {

    
    // Form kontrollerini temizle
    this.formGroup.patchValue({
      latitude: '',
      longitude: ''
    }, { emitEvent: false }); // Sonsuz loop'u önlemek için

    // Form kontrollerini pristine ve untouched yap
    this.formGroup.get('latitude')?.markAsUntouched();
    this.formGroup.get('latitude')?.markAsPristine();
    this.formGroup.get('longitude')?.markAsUntouched();
    this.formGroup.get('longitude')?.markAsPristine();
    

  }


  private updateLocationInForm(coordinates: any): void {
    if (coordinates && coordinates.latitude && coordinates.longitude) {
      // Form kontrollerini güncelle
      this.formGroup.patchValue({
        latitude: coordinates.latitude,
        longitude: coordinates.longitude
      }, { emitEvent: false }); // Sonsuz loop'u önlemek için

      // Form kontrollerini touched olarak işaretle
      this.formGroup.get('latitude')?.markAsTouched();
      this.formGroup.get('longitude')?.markAsTouched();
      

    }
  }

  // ============================================
  // PHOTO UPLOAD METODLARI - FORM SYNC İLE GÜNCELLENDİ
  // ============================================

  onPhotosChanged(photos: any[]): void {
 
    
    // Local state'i güncelle
    this.photos = [...photos];
    this.selectedImageFiles = photos.map(photo => photo.file).filter(file => file);
    
    // Ana component'e bildir
    this.photosChanged.emit(photos);
    
   
  }

  onPhotoUploaded(photo: any): void {
   
    this.photoUploaded.emit(photo);
  }

  onPhotoRemoved(index: number): void {
    
    this.photoRemoved.emit(index);
  }

  onMainPhotoChanged(index: number): void {
    
    this.mainPhotoChanged.emit(index);
  }

  onPhotosReordered(photos: any[]): void {
  
    
    // Local state'i güncelle
    this.photos = [...photos];
    this.selectedImageFiles = photos.map(photo => photo.file).filter(file => file);
    
    // Ana component'e bildir
    this.photosReordered.emit(photos);
    this.parkingLotImagesReordered.emit(this.selectedImageFiles);
  }

  // ============================================
  // DATA PERSISTENCE METODLARI - YENİ EKLENEN
  // ============================================

  // Ana component'ten fotoğrafları set etmek için
  setPhotos(photos: any[]): void {
    
    this.photos = [...photos];
    this.selectedImageFiles = photos.map(photo => photo.file).filter(file => file);
  
  }

  // Ana component'ten konum set etmek için
  setLocation(latitude: number, longitude: number): void {
    
    
    // Form'u güncelle
    this.formGroup.patchValue({
      latitude: latitude,
      longitude: longitude
    }, { emitEvent: false });

    // ✅ KESIN ÇÖZÜM: LocationPicker'ı güncelle
    setTimeout(() => {
      if (this.locationPickerComponent) {
        this.locationPickerComponent.selectedLocation = { latitude, longitude };
        this.locationPickerComponent.updateSelectedLocationInfo(latitude, longitude);
      }
    }, 100);
  }

  // ============================================
  // HARİTA METODLARI - AYNI KALDI
  // ============================================

  openInGoogleMaps(): void {
    const latitude = this.formGroup.get('latitude')?.value;
    const longitude = this.formGroup.get('longitude')?.value;
    
    if (latitude && longitude) {
      const url = `https://www.google.com/maps?q=${latitude},${longitude}`;
      window.open(url, '_blank');
    }
  }

  copyCoordinates(): void {
    const latitude = this.formGroup.get('latitude')?.value;
    const longitude = this.formGroup.get('longitude')?.value;
    
    if (latitude && longitude) {
      const coordinates = `${parseFloat(latitude).toFixed(6)}, ${parseFloat(longitude).toFixed(6)}`;
      
      if (navigator.clipboard) {
        navigator.clipboard.writeText(coordinates).then(() => {
         
        }).catch(err => {
          console.error('Kopyalama hatası:', err);
        });
      }
    }
  }


  isFieldInvalid(fieldName: string): boolean {
    const control = this.formGroup.get(fieldName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  getFieldError(fieldName: string): string {
    const control = this.formGroup.get(fieldName);

    if (control && control.errors && (control.dirty || control.touched)) {
      const errors = control.errors;
      
      if (errors['required']) {
        if (fieldName === 'latitude') {
          return 'Lütfen haritadan konum seçiniz (Enlem)';
        }
        if (fieldName === 'longitude') {
          return 'Lütfen haritadan konum seçiniz (Boylam)';
        }
        return 'Bu alan zorunludur';
      }
      
      if (errors['minlength']) return `En az ${errors['minlength'].requiredLength} karakter olmalıdır`;
      if (errors['maxlength']) return `En fazla ${errors['maxlength'].requiredLength} karakter olabilir`;
      if (errors['min']) return `En az ${errors['min'].min} olmalıdır`;
      if (errors['max']) return `En fazla ${errors['max'].max} olabilir`;
      if (errors['invalidFormat']) return 'Geçersiz format';
      if (errors['invalidLatitude']) return 'Enlem -90 ile 90 arasında olmalıdır';
      if (errors['invalidLongitude']) return 'Boylam -180 ile 180 arasında olmalıdır';
    }
    
    return '';
  }
}