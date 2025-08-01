// steps/basic-info-step/basic-info-step.component.ts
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

  @ViewChild('locationPicker') locationPickerComponent!: LocationPickerComponent;

  parseFloat = parseFloat;

  onLocationSelected(event: any): void {
    this.locationSelected.emit(event);
  }

  onLocationConfirmed(event: any): void {
    this.locationConfirmed.emit(event);
  }

  onLocationError(event: any): void {
    this.locationError.emit(event);
  }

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

  // Step component kendi validation metodları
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
