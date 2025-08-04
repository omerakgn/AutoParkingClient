// steps/basic-info-step/basic-info-step.component.ts - Worker pattern gibi basit

import { Component, Input, Output, EventEmitter, ViewChild } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { LocationPickerComponent } from '../../../location-picker/location-picker.component';

@Component({
  selector: 'app-basic-info-step',
  templateUrl: './basic-info-step.component.html',
  styleUrls: ['./basic-info-step.component.css'],
  standalone: false
})
export class BasicInfoStepComponent {
  @Input() formGroup!: FormGroup;
  
  @Output() locationSelected = new EventEmitter<any>();
  @Output() locationConfirmed = new EventEmitter<any>();
  @Output() locationError = new EventEmitter<any>();
  
  // Worker pattern gibi basit - sadece dosyalar
  @Output() parkingLotImagesSelected = new EventEmitter<File[]>();
  @Output() parkingLotImageCleared = new EventEmitter<number>(); // ✅ YENİ EKLEME
  @Output() allParkingLotImagesCleared = new EventEmitter<void>(); // ✅ YENİ EKLEME // ✅ Çoğul form

  @ViewChild('locationPicker') locationPickerComponent!: LocationPickerComponent;
  
  parseFloat = parseFloat;
  
  // Basit değişken
  selectedImageFiles: File[] = [];

  // Konum metodları - aynı
  onLocationSelected(event: any): void {
    this.locationSelected.emit(event);
  }

  onLocationConfirmed(event: any): void {
    this.locationConfirmed.emit(event);
  }

  onLocationError(event: any): void {
    this.locationError.emit(event);
  }

  // Worker pattern gibi basit fotoğraf metodları
  onImagesSelected(files: File[]): void {
    console.log('📸 BasicInfoStep: Fotoğraflar seçildi:', files.length, 'dosya');
    
    this.selectedImageFiles = files; // Local state'i güncelle
    this.parkingLotImagesSelected.emit(files); // Parent'a bildir
    
    files.forEach((file, index) => {
      console.log(`📸 BasicInfoStep: Dosya ${index + 1}:`, file.name);
    });
  }

  // ✅ YENİ EKLEME: Dosya silme event handler'ı
  onImageCleared(index: number): void {
    console.log('📸 BasicInfoStep: Fotoğraf silindi, index:', index);
    this.parkingLotImageCleared.emit(index); // Parent'a bildir
  }

  // ✅ YENİ EKLEME: Tüm dosyaları temizleme event handler'ı
  onAllImagesCleared(): void {
    console.log('📸 BasicInfoStep: Tüm fotoğraflar temizlendi');
    this.selectedImageFiles = []; // Local state'i temizle
    this.allParkingLotImagesCleared.emit(); // Parent'a bildir
  }

  onImageValidationError(errorMessage: string): void {
    console.error('Validation hatası:', errorMessage);
  }

  // Harita metodları - aynı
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
          console.log('Koordinatlar kopyalandı: ' + coordinates);
        }).catch(err => {
          console.error('Kopyalama hatası:', err);
        });
      }
    }
  }

  // Validasyon metodları - aynı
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