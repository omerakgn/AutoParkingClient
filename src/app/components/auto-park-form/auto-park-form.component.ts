import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { AutoParkService } from '../../services/auto-park.service';
import { CompleteAutoParkService } from '../../services/complete-auto-park.service';
import { AutoPark, AutoParkInfo } from '../../models/auto-park.model';
import { ParkingSpot } from '../../models/parkingSpot';
import { Worker } from '../../models/worker';
import { Pricing } from '../../models/pricing';
import { CompleteAutoParkRequest } from '../../models/requests/complete-autopark-request.model';
import { CreateWorkerRequest } from '../../models/requests/create-worker-request.model';
import { ParkingSpotType } from '../../enums/parkingspottype';
import { Router } from '@angular/router';
import { ToastrService } from '../../services/toastr.service';
import { LocationPickerComponent } from '../location-picker/location-picker.component';
import { ChangeDetectorRef } from '@angular/core';


export const PARKING_SPOT_TYPE_LABELS: Record<ParkingSpotType, string> = {
  [ParkingSpotType.Standard]: 'Standart',
  [ParkingSpotType.Motorcycle]: 'Motosiklet',
  [ParkingSpotType.Bicycle]: 'Bisiklet',
  [ParkingSpotType.Truck]: 'Kamyon',
  [ParkingSpotType.Electric]: 'Elektrikli Araç',
  [ParkingSpotType.DisabledCar]: 'Engelli Aracı'
};

export interface LocationCoordinates {
  latitude: number;
  longitude: number;
}

@Component({
  selector: 'app-auto-park-form',
  templateUrl: './auto-park-form.component.html',
  styleUrls: ['./auto-park-form.component.css'],
  standalone: false,
})
export class AutoParkFormComponent implements OnInit {
  autoParkForm: FormGroup;
  currentStep = 0;
  totalSteps = 5;
  isLoading = false;
  
  ParkingSpotType = ParkingSpotType;
  PARKING_SPOT_TYPE_LABELS = PARKING_SPOT_TYPE_LABELS;
  parkingSpotTypes = [
    ParkingSpotType.Standard,
    ParkingSpotType.Motorcycle,
    ParkingSpotType.Bicycle,
    ParkingSpotType.Truck,
    ParkingSpotType.Electric,
    ParkingSpotType.DisabledCar
  ];

  @ViewChild('locationPicker') locationPickerComponent!: LocationPickerComponent;
 
  stepTitles = [
    'Temel Bilgiler',
    'Özellikler ve Alan Dağılımı',
    'Fiyatlandırma',
    'Çalışan Bilgileri',
    'Park Alanları'
  ];

  constructor(
    private fb: FormBuilder,
    private autoParkService: AutoParkService,
    private completeAutoParkService: CompleteAutoParkService,
    private router: Router,
    private toastrService: ToastrService,
    private cdr: ChangeDetectorRef
  ) {
    this.autoParkForm = this.createForm();
  }

  ngOnInit() {
    this.setupFormValidation();
  }

  Math = Math;
  parseFloat = parseFloat;
  parseInt = parseInt;
  // auto-park-form.component.ts - PART 2 (Helper Methods)

  getSpotTypeLabel(spotType: any): string {
    if (spotType === null || spotType === undefined) {
      return 'Seçilmemiş';
    }
    return this.PARKING_SPOT_TYPE_LABELS[spotType as ParkingSpotType] || 'Bilinmeyen Tip';
  }

  getSelectedFeatures(): string[] {
    const features: string[] = [];
    const infoValue = this.infoForm.value;
    
    if (infoValue.isActive) features.push('Aktif');
    if (infoValue.hasChargingStation) features.push('Şarj İstasyonu');
    if (infoValue.hasCarWash) features.push('Araç Yıkama');
    if (infoValue.hasToilet) features.push('Tuvalet');
    if (infoValue.hasDisabledSlot) features.push('Engelli Alanı');
    if (infoValue.hasSecurity) features.push('Güvenlik');
    if (infoValue.hasMotorcycleSlot) features.push('Motosiklet Alanı');
    if (infoValue.hasBicycleSlot) features.push('Bisiklet Parkı');
    if (infoValue.isFree) features.push('Ücretsiz');
    if (infoValue.hasTruckSlot) features.push('Kamyon Alanı'); // Yeni eklendi
    
    return features;
  }

  isFreeParkingSelected(): boolean {
    return this.infoForm.get('isFree')?.value || false;
  }

  getProgressPercentage(): number {
    let totalSteps = this.totalSteps;
    let currentProgress = this.currentStep;
    
    if (this.isFreeParkingSelected()) {
      totalSteps = totalSteps - 1;
      
      if (this.currentStep > 2) {
        currentProgress = currentProgress - 1;
      }
    }
    
    return ((currentProgress + 1) / totalSteps) * 100;
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  showValidationErrors(): void {
    const firstErrorElement = document.querySelector('.error');
    if (firstErrorElement) {
      firstErrorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  generateSpotNumber(): string {
  const currentCount = this.parkingSpots.length + 1;
  const letter = String.fromCharCode(65 + Math.floor((currentCount - 1) / 26)); // A, B, C...
  const number = ((currentCount - 1) % 26) + 1;
  return `${letter}${number}`;
}

  generateSequentialSpotNumber(index: number): string {
    const lettersPerGroup = 26;
    const letterIndex = Math.floor((index - 1) / lettersPerGroup);
    const numberInGroup = ((index - 1) % lettersPerGroup) + 1;
    
    const letter = String.fromCharCode(65 + letterIndex);
    return `${letter}${numberInGroup}`;
  }

  // GETTERS
  get workers(): FormArray {
    return this.autoParkForm.get('workers') as FormArray;
  }

  get parkingSpots(): FormArray {
    return this.autoParkForm.get('parkingSpots') as FormArray;
  }

  get infoForm(): FormGroup {
    return this.autoParkForm.get('info') as FormGroup;
  }

  get pricing(): FormArray {
    return this.autoParkForm.get('pricing') as FormArray;
  }

get availableSlotFeatures(): { 
  hasCharging: boolean, 
  hasDisabled: boolean, 
  hasMotorcycle: boolean, 
  hasBicycle: boolean,
  hasTruck: boolean
} {
  const infoFormValue = this.infoForm.value;
  return {
    hasCharging: infoFormValue.hasChargingStation || false,
    hasDisabled: infoFormValue.hasDisabledSlot || false,
    hasMotorcycle: infoFormValue.hasMotorcycleSlot || false,
    hasBicycle: infoFormValue.hasBicycleSlot || false,
    hasTruck: infoFormValue.hasTruckSlot || false // DÜZELTİLDİ
  };
}
  // auto-park-form.component.ts - PART 3 (Form Creation & Setup)

  createForm(): FormGroup {
    return this.fb.group({
      info: this.fb.group({
        name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
        address: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(200)]],
        parkingFloors: [1, [Validators.required, Validators.min(1), Validators.max(10)]],
        latitude: ['', [Validators.required, this.latitudeValidator]],
        longitude: ['', [Validators.required, this.longitudeValidator]],
        totalSpots: [null, [Validators.required, Validators.min(1), Validators.max(1000)]],
        
        totalBicycleSpots: [0, [Validators.min(0)]],
        availableBicycleSpots: [0, [Validators.min(0)]],
        totalMotorcycleSpots: [0, [Validators.min(0)]],
        availableMotorcycleSpots: [0, [Validators.min(0)]],
        totalTruckSpots: [0, [Validators.min(0)]],
        availableTruckSpots: [0, [Validators.min(0)]],
        totalCarSpots: [0, [Validators.min(0)]],
        availableCarSpots: [0, [Validators.min(0)]],
        totalElectricCarSpots: [0, [Validators.min(0)]],
        availableElectricCarSpots: [0, [Validators.min(0)]],
        totalDisabledCarSpots: [0, [Validators.min(0)]],
        availableDisabledCarSpots: [0, [Validators.min(0)]],
        
        isActive: [true],
        hasChargingStation: [false],
        hasCarWash: [false],
        hasToilet: [false],
        hasDisabledSlot: [false],
        hasSecurity: [false],
        hasMotorcycleSlot: [false],
        hasBicycleSlot: [false],
        hasMosque: [false],
        hasTruckSlot: [false],
        isFree: [false]
      }, { validators: this.spotsValidator }),
      
      pricing: this.fb.array([]),
      workers: this.fb.array([]),
      parkingSpots: this.fb.array([])
    });
  }

  setupFormValidation(): void {
    this.addDefaultPricing(false);
    
    this.autoParkForm.get('info.totalSpots')?.valueChanges.subscribe(value => {
      this.validateSpotDistribution();
    });

    const spotFields = [
      'totalBicycleSpots', 'totalMotorcycleSpots', 'totalTruckSpots', 
      'totalCarSpots', 'totalElectricCarSpots', 'totalDisabledCarSpots'
    ];
    
    spotFields.forEach(field => {
      this.autoParkForm.get(`info.${field}`)?.valueChanges.subscribe(() => {
        this.validateSpotDistribution();
      });
    });

    this.autoParkForm.get('info.isFree')?.valueChanges.subscribe(isFree => {
      const pricingArray = this.pricing;
      if (isFree) {
        pricingArray.clear();
        this.addDefaultPricing(true);
        if (this.currentStep === 2) {
          this.currentStep = 3;
        }
      } else {
        if (pricingArray.length === 0) {
          this.addDefaultPricing(false);
        }
      }
    });

    this.autoParkForm.get('info.hasChargingStation')?.valueChanges.subscribe(() => {
      this.updateSlotCompatibility();
    });

    this.autoParkForm.get('info.hasDisabledSlot')?.valueChanges.subscribe(() => {
      this.updateSlotCompatibility();
    });

    this.autoParkForm.get('info.hasMotorcycleSlot')?.valueChanges.subscribe(() => {
      this.updateSlotCompatibility();
    });

    this.autoParkForm.get('info.hasBicycleSlot')?.valueChanges.subscribe(() => {
      this.updateSlotCompatibility();
    });
    this.autoParkForm.get('info.hasTruckSlot')?.valueChanges.subscribe(() => {
      this.updateSlotCompatibility();
    });
  }

  private updateSlotCompatibility(): void {
    const features = this.availableSlotFeatures;
    
    for (let i = 0; i < this.parkingSpots.length; i++) {
      const spotGroup = this.parkingSpots.at(i) as FormGroup;
      const currentValues = spotGroup.value;
      
      let needsUpdate = false;
      const updates: any = {};
      
      // Elektrikli araç kontrolü
      if (currentValues.spotType === ParkingSpotType.Electric && !features.hasCharging) {
        updates.spotType = ParkingSpotType.Standard;
        needsUpdate = true;
      }
      
      // Engelli araç kontrolü
      if (currentValues.spotType === ParkingSpotType.DisabledCar && !features.hasDisabled) {
        updates.spotType = ParkingSpotType.Standard;
        needsUpdate = true;
      }
      
      // Motosiklet kontrolü
      if (currentValues.spotType === ParkingSpotType.Motorcycle && !features.hasMotorcycle) {
        updates.spotType = ParkingSpotType.Standard;
        needsUpdate = true;
      }
      
      // Bisiklet kontrolü
      if (currentValues.spotType === ParkingSpotType.Bicycle && !features.hasBicycle) {
        updates.spotType = ParkingSpotType.Standard;
        needsUpdate = true;
      }
      
      // Kamyon kontrolü - EKLENEN KISM
      if (currentValues.spotType === ParkingSpotType.Truck && !features.hasTruck) {
        updates.spotType = ParkingSpotType.Standard;
        needsUpdate = true;
      }
      
      if (needsUpdate) {
        spotGroup.patchValue(updates);
        console.log(`Slot ${currentValues.spotNumber} özellikleri güncellendi:`, updates);
      }
    }
  }
  // auto-park-form.component.ts - PART 4 (Location Picker & Validation)

  onLocationSelected(event: any): void {
    console.log('Konum seçildi (onLocationSelected):', event);
    
    let coordinates: LocationCoordinates;
    
    if (event && typeof event === 'object') {
      if (event.latitude !== undefined && event.longitude !== undefined) {
        coordinates = { latitude: event.latitude, longitude: event.longitude };
      }
      else if (event.detail && event.detail.latitude !== undefined) {
        coordinates = { latitude: event.detail.latitude, longitude: event.detail.longitude };
      }
      else if (event.coords) {
        coordinates = { latitude: event.coords.latitude, longitude: event.coords.longitude };
      }
      else {
        console.warn('Beklenmeyen event formatı:', event);
        return;
      }
    } else {
      console.warn('Geçersiz event:', event);
      return;
    }
    
    this.infoForm.patchValue({
      latitude: coordinates.latitude.toString(),
      longitude: coordinates.longitude.toString()
    });
    
    const latControl = this.infoForm.get('latitude');
    const lngControl = this.infoForm.get('longitude');
    
    if (latControl) {
      latControl.markAsTouched();
      latControl.markAsDirty();
      latControl.updateValueAndValidity();
    }
    
    if (lngControl) {
      lngControl.markAsTouched();
      lngControl.markAsDirty();
      lngControl.updateValueAndValidity();
    }
  }

  onLocationConfirmed(event: any): void {
    console.log('Konum onaylandı:', event);
    
    let coordinates: LocationCoordinates;
    
    if (event && typeof event === 'object') {
      if (event.latitude !== undefined && event.longitude !== undefined) {
        coordinates = { latitude: event.latitude, longitude: event.longitude };
      }
      else if (event.detail && event.detail.latitude !== undefined) {
        coordinates = { latitude: event.detail.latitude, longitude: event.detail.longitude };
      }
      else if (event.coords) {
        coordinates = { latitude: event.coords.latitude, longitude: event.coords.longitude };
      }
      else {
        console.warn('Beklenmeyen event formatı:', event);
        return;
      }
    } else {
      console.warn('Geçersiz event:', event);
      return;
    }
    
    this.infoForm.patchValue({
      latitude: coordinates.latitude.toString(),
      longitude: coordinates.longitude.toString()
    });
    
    const latControl = this.infoForm.get('latitude');
    const lngControl = this.infoForm.get('longitude');
    
    if (latControl) {
      latControl.markAsTouched();
      latControl.markAsDirty();
      latControl.updateValueAndValidity();
    }
    
    if (lngControl) {
      lngControl.markAsTouched();
      lngControl.markAsDirty();
      lngControl.updateValueAndValidity();
    }
    
    this.toastrService.success('Konum başarıyla seçildi', 'Başarılı');
  }

  onLocationError(event: any): void {
    console.error('Konum hatası:', event);
    
    let errorMessage: string;
    
    if (typeof event === 'string') {
      errorMessage = event;
    } else if (event && event.message) {
      errorMessage = event.message;
    } else if (event && event.detail && event.detail.message) {
      errorMessage = event.detail.message;
    } else {
      errorMessage = 'Bilinmeyen konum hatası';
    }
    
    this.toastrService.error(errorMessage, 'Konum Hatası');
  }

  onMapReady(map: any): void {
    console.log('Harita hazır:', map);
    setTimeout(() => {
      if (map && map.invalidateSize) {
        map.invalidateSize();
      }
    }, 100);
  }

  openInGoogleMaps(): void {
    const latitude = this.infoForm.get('latitude')?.value;
    const longitude = this.infoForm.get('longitude')?.value;
    
    if (latitude && longitude) {
      const url = `https://www.google.com/maps?q=${latitude},${longitude}`;
      window.open(url, '_blank');
    }
  }

  copyCoordinates(): void {
    const latitude = this.infoForm.get('latitude')?.value;
    const longitude = this.infoForm.get('longitude')?.value;
    
    if (latitude && longitude) {
      const coordinates = `${parseFloat(latitude).toFixed(6)}, ${parseFloat(longitude).toFixed(6)}`;
      
      if (navigator.clipboard) {
        navigator.clipboard.writeText(coordinates).then(() => {
          this.toastrService.success('Koordinatlar kopyalandı: ' + coordinates, 'Başarılı');
        }).catch(err => {
          console.error('Kopyalama hatası:', err);
          this.fallbackCopyToClipboard(coordinates);
        });
      } else {
        this.fallbackCopyToClipboard(coordinates);
      }
    }
  }

  private fallbackCopyToClipboard(text: string): void {
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();
    
    try {
      document.execCommand('copy');
      this.toastrService.success('Koordinatlar kopyalandı: ' + text, 'Başarılı');
    } catch (err) {
      console.error('Kopyalama hatası:', err);
      this.toastrService.error('Kopyalama başarısız. Koordinatlar: ' + text, 'Hata');
    }
    
    document.body.removeChild(textArea);
  }

  // VALIDATORS
  latitudeValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    
    const value = typeof control.value === 'string' ? parseFloat(control.value) : control.value;
    if (isNaN(value)) {
      return { invalidFormat: true };
    }
    
    if (value < -90 || value > 90) {
      return { invalidLatitude: true };
    }
    
    return null;
  }

  longitudeValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    
    const value = typeof control.value === 'string' ? parseFloat(control.value) : control.value;
    if (isNaN(value)) {
      return { invalidFormat: true };
    }
    
    if (value < -180 || value > 180) {
      return { invalidLongitude: true };
    }
    
    return null;
  }

  spotsValidator(group: AbstractControl): ValidationErrors | null {
    const infoGroup = group as FormGroup;
    const totalSpots = infoGroup.get('totalSpots')?.value;
    
    if (!totalSpots || totalSpots <= 0) return null;
    
    const detailedSpotsTotal = 
      (parseInt(infoGroup.get('totalBicycleSpots')?.value) || 0) +
      (parseInt(infoGroup.get('totalMotorcycleSpots')?.value) || 0) +
      (parseInt(infoGroup.get('totalTruckSpots')?.value) || 0) +
      (parseInt(infoGroup.get('totalCarSpots')?.value) || 0) +
      (parseInt(infoGroup.get('totalElectricCarSpots')?.value) || 0) +
      (parseInt(infoGroup.get('totalDisabledCarSpots')?.value) || 0);
    
    if (totalSpots !== detailedSpotsTotal) {
      return { spotDistributionMismatch: { total: totalSpots, distributed: detailedSpotsTotal } };
    }
    
    return null;
  }

  phoneNumberValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    
    const phoneRegex = /^(\+90|0)?[5][0-9]{9}$/;
    if (!phoneRegex.test(control.value)) {
      return { invalidPhone: true };
    }
    
    return null;
  }

  spotNumberValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    
    const spotRegex = /^[A-Z0-9-]{1,10}$/;
    if (!spotRegex.test(control.value)) {
      return { invalidSpotNumber: true };
    }
    
    return null;
  }
  // auto-park-form.component.ts - PART 5 (Spot Distribution & Navigation)

  validateSpotDistribution(): boolean {
    const infoValues = this.infoForm.value;
    const totalSpots = parseInt(infoValues.totalSpots) || 0;
    
    if (totalSpots <= 0) return true;
    
    const detailedSpotsTotal = 
      (parseInt(infoValues.totalBicycleSpots) || 0) +
      (parseInt(infoValues.totalMotorcycleSpots) || 0) +
      (parseInt(infoValues.totalTruckSpots) || 0) +
      (parseInt(infoValues.totalCarSpots) || 0) +
      (parseInt(infoValues.totalElectricCarSpots) || 0) +
      (parseInt(infoValues.totalDisabledCarSpots) || 0);
    
    const difference = totalSpots - detailedSpotsTotal;
    
    if (difference !== 0) {
      console.log(`Alan dağılımı uyumsuzluğu: Toplam ${totalSpots}, Detay toplamı ${detailedSpotsTotal}, Fark: ${difference}`);
      return false;
    }
    
    return true;
  }

  getSpotDistributionStatus(): { isValid: boolean, difference: number, message: string } {
    const infoValues = this.infoForm.value;
    const totalSpots = parseInt(infoValues.totalSpots) || 0;
    
    if (totalSpots <= 0) {
      return { isValid: true, difference: 0, message: '' };
    }
    
    const detailedSpotsTotal = 
      (parseInt(infoValues.totalBicycleSpots) || 0) +
      (parseInt(infoValues.totalMotorcycleSpots) || 0) +
      (parseInt(infoValues.totalTruckSpots) || 0) +
      (parseInt(infoValues.totalCarSpots) || 0) +
      (parseInt(infoValues.totalElectricCarSpots) || 0) +
      (parseInt(infoValues.totalDisabledCarSpots) || 0);
    
    const difference = totalSpots - detailedSpotsTotal;
    
    if (difference > 0) {
      return { 
        isValid: false, 
        difference, 
        message: `${difference} adet alan eksik. Lütfen alan dağılımını tamamlayın.` 
      };
    } else if (difference < 0) {
      return { 
        isValid: false, 
        difference, 
        message: `${Math.abs(difference)} adet alan fazla. Toplam alan sayısından fazla olamaz.` 
      };
    } else {
      return { 
        isValid: true, 
        difference: 0, 
        message: 'Alan dağılımı doğru!' 
      };
    }
  }

  // NAVIGATION METHODS
  nextStep(): void {
    console.log('nextStep çağrıldı, currentStep:', this.currentStep);
    console.log('Form valid durumu:', this.autoParkForm.valid);
    console.log('Mevcut adım valid durumu:', this.validateCurrentStep());
    
    if (this.currentStep < this.totalSteps - 1) {
      if (this.validateCurrentStep()) {
        let nextStep = this.currentStep + 1;
        
        if (nextStep === 2 && this.isFreeParkingSelected()) {
          nextStep = 3;
        }
        
        this.currentStep = nextStep;
        this.scrollToTop();
        console.log('Yeni adım:', this.currentStep);
      } else {
        console.log('Adım validasyonu başarısız');
        this.markCurrentStepAsTouched();
        this.showValidationErrors();
      }
    } else {
      this.onSubmit();
    }
  }

  prevStep(): void {
    if (this.currentStep > 0) {
      let prevStep = this.currentStep - 1;
      
      if (prevStep === 2 && this.isFreeParkingSelected()) {
        prevStep = 1;
      }
      
      this.currentStep = prevStep;
      this.scrollToTop();
    }
  }

  goToStep(step: number): void {
    if (step >= 0 && step < this.totalSteps) {
      if (step === 2 && this.isFreeParkingSelected()) {
        return;
      }
      
      if (this.canGoToStep(step)) {
        this.currentStep = step;
        this.scrollToTop();
      }
    }
  }

  canGoToStep(step: number): boolean {
    if (step <= this.currentStep) {
      return true;
    }
    
    if (step === 2 && this.isFreeParkingSelected()) {
      return false;
    }
    
    for (let i = 0; i < step; i++) {
      if (i === 2 && this.isFreeParkingSelected()) {
        continue;
      }
      
      if (!this.isStepValid(i)) {
        return false;
      }
    }
    
    return true;
  }

  isStepValid(step: number): boolean {
  console.log(`isStepValid çağrıldı, step: ${step}`);
  
  switch (step) {
    case 0:
      const basicFieldsValid = 
        this.infoForm.get('name')?.valid &&
        this.infoForm.get('address')?.valid &&
        this.infoForm.get('parkingFloors')?.valid &&
        this.infoForm.get('latitude')?.valid &&
        this.infoForm.get('longitude')?.valid &&
        this.infoForm.get('totalSpots')?.valid;
      
      console.log('Basic fields valid:', basicFieldsValid);
      return !!basicFieldsValid;
      
    case 1:
      const distributionStatus = this.getSpotDistributionStatus();
      const featureSlotRequirements = this.validateFeatureSlotRequirements();
      
      console.log('Distribution status:', distributionStatus);
      console.log('Feature slot requirements:', featureSlotRequirements);
      
      return distributionStatus.isValid && featureSlotRequirements.isValid;
      
    case 2:
      if (this.isFreeParkingSelected()) {
        return true;
      }
      const pricingValid = this.pricing.valid && this.pricing.length > 0;
      console.log('Pricing valid:', pricingValid);
      return pricingValid;
      
    case 3:
      const workersValid = this.workers.length === 0 || this.workers.valid;
      console.log('Workers valid:', workersValid);
      return workersValid;
      
    case 4:
      const spotsValid = this.parkingSpots.length === 0 || this.parkingSpots.valid;
      const spotsFeatureCompatibility = this.validateParkingSpotsFeatureCompatibility();
      
      console.log('Spots valid:', spotsValid);
      console.log('Spots feature compatibility:', spotsFeatureCompatibility);
      
      return spotsValid && spotsFeatureCompatibility.isValid;
      
    default:
      return false;
  }
}

  validateCurrentStep(): boolean {
    console.log('validateCurrentStep çağrıldı, currentStep:', this.currentStep);
    
    if (this.currentStep === 0) {
      const nameValid = this.infoForm.get('name')?.valid;
      const addressValid = this.infoForm.get('address')?.valid;
      const latControl = this.infoForm.get('latitude');
      const lngControl = this.infoForm.get('longitude');
      const latValue = latControl?.value;
      const lngValue = lngControl?.value;
      const totalSpotsValid = this.infoForm.get('totalSpots')?.valid;
      
      console.log('Name valid:', nameValid);
      console.log('Address valid:', addressValid);
      console.log('Total spots valid:', totalSpotsValid);
      console.log('Latitude valid:', latControl?.valid, 'Value:', latValue);
      console.log('Longitude valid:', lngControl?.valid, 'Value:', lngValue);
      
      if (!nameValid) {
        this.toastrService.error('Lütfen otopark adını giriniz', 'Eksik Bilgi');
        return false;
      }
      
      if (!addressValid) {
        this.toastrService.error('Lütfen adres bilgisini giriniz', 'Eksik Bilgi');
        return false;
      }
      
      if (!totalSpotsValid) {
        this.toastrService.error('Lütfen toplam alan sayısını giriniz', 'Eksik Bilgi');
        return false;
      }
      
      if (!latValue) {
        this.toastrService.error('Lütfen haritadan konum seçiniz (Enlem)', 'Konum Gerekli');
        latControl?.setErrors({ required: true });
        latControl?.markAsTouched();
        return false;
      }
      
      if (!lngValue) {
        this.toastrService.error('Lütfen haritadan konum seçiniz (Boylam)', 'Konum Gerekli');
        lngControl?.setErrors({ required: true });
        lngControl?.markAsTouched();
        return false;
      }
      
      if (!this.isValidCoordinates(latValue, lngValue)) {
        this.toastrService.error('Seçilen koordinatlar geçerli değil', 'Konum Hatası');
        return false;
      }
      
      return true;
    }
    
   if (this.currentStep === 1) {
    const distributionStatus = this.getSpotDistributionStatus();
    const featureSlotRequirements = this.validateFeatureSlotRequirements();
    
    if (!distributionStatus.isValid) {
      this.toastrService.error(distributionStatus.message, 'Alan Dağılımı Hatası');
      return false;
    }
  
    if (!featureSlotRequirements.isValid) {
      const errorMessage = featureSlotRequirements.missingFeatures.join('\n');
      this.toastrService.error(errorMessage, 'Özellik-Alan Uyumsuzluğu');
      return false;
    }
    
    return true;
}
    
    const isValid = this.isStepValid(this.currentStep);
    
    if (this.currentStep === 4 && isValid && this.parkingSpots.length > 0) {
      const slotFeatureValid = this.validateSlotFeatures();
      const spotsFeatureCompatibility = this.validateParkingSpotsFeatureCompatibility();
      
      if (!spotsFeatureCompatibility.isValid) {
        const errorMessage = spotsFeatureCompatibility.missingSpotTypes.join('\n');
        this.toastrService.error(errorMessage, 'Slot-Özellik Uyumsuzluğu');
        return false;
      }
      
      return slotFeatureValid;
    }
    return isValid;
  }

  private isValidCoordinates(lat: number | string, lng: number | string): boolean {
    const latNum = typeof lat === 'string' ? parseFloat(lat) : lat;
    const lngNum = typeof lng === 'string' ? parseFloat(lng) : lng;
    
    return !isNaN(latNum) && !isNaN(lngNum) && 
           latNum >= -90 && latNum <= 90 && 
           lngNum >= -180 && lngNum <= 180;
  }
  // auto-park-form.component.ts - PART 6 (Touch & Error Handling)

  markCurrentStepAsTouched(): void {
    switch (this.currentStep) {
      case 0:
        this.markFormGroupTouched(this.infoForm);
        break;
      case 1:
        this.markFormGroupTouched(this.infoForm);
        break;
      case 2:
        this.markFormArrayTouched(this.pricing);
        break;
      case 3:
        this.markFormArrayTouched(this.workers);
        break;
      case 4:
        this.markFormArrayTouched(this.parkingSpots);
        break;
    }
  }

  markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
      
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  markFormArrayTouched(formArray: FormArray): void {
    formArray.controls.forEach(control => {
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      } else {
        control.markAsTouched();
      }
    });
  }

  markAllAsTouched(): void {
    this.autoParkForm.markAllAsTouched();
  }

  // ERROR HANDLING METHODS
  isFieldInvalid(fieldName: string, groupName?: string): boolean {
    const control = groupName 
      ? this.autoParkForm.get(`${groupName}.${fieldName}`)
      : this.autoParkForm.get(fieldName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  getFieldError(fieldName: string, groupName?: string): string {
    const control = groupName 
      ? this.autoParkForm.get(`${groupName}.${fieldName}`)
      : this.autoParkForm.get(fieldName);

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
    
    if (groupName === 'info') {
      const infoGroup = this.infoForm;
      if (infoGroup.errors?.['spotDistributionMismatch']) {
        const error = infoGroup.errors['spotDistributionMismatch'];
        return `Alan dağılımı uyumsuz: Toplam ${error.total}, Dağıtılan ${error.distributed}`;
      }
    }
    
    return '';
  }

  isArrayFieldInvalid(arrayName: string, index: number, fieldName: string): boolean {
    const control = this.autoParkForm.get(`${arrayName}.${index}.${fieldName}`);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  getArrayFieldError(arrayName: string, index: number, fieldName: string): string {
    const control = this.autoParkForm.get(`${arrayName}.${index}.${fieldName}`);
    
    if (control && control.errors && (control.dirty || control.touched)) {
      const errors = control.errors;
      
      if (errors['required']) return 'Bu alan zorunludur';
      if (errors['minlength']) return `En az ${errors['minlength'].requiredLength} karakter olmalıdır`;
      if (errors['maxlength']) return `En fazla ${errors['maxlength'].requiredLength} karakter olabilir`;
      if (errors['min']) return `En az ${errors['min'].min} olmalıdır`;
      if (errors['max']) return `En fazla ${errors['max'].max} olabilir`;
      if (errors['invalidPhone']) return 'Geçerli bir telefon numarası giriniz';
      if (errors['invalidSpotNumber']) return 'Geçerli bir alan numarası giriniz';
      if (errors['pattern']) return 'Geçerli bir format giriniz';
    }
    
    return '';
  }

  isStepCompleted(step: number): boolean {
    return this.isStepValid(step);
  }

  getStepValidationSummary(): string[] {
    const summary: string[] = [];
    
    if (!this.isStepValid(0)) {
      summary.push('Temel bilgiler eksik veya hatalı');
    }
    
    if (!this.isStepValid(1)) {
      summary.push('Alan dağılımı eksik veya hatalı');
    }
    
    if (!this.isStepValid(2)) {
      summary.push('Fiyatlandırma bilgileri eksik veya hatalı');
    }
    
    if (!this.isStepValid(3) && this.workers.length > 0) {
      summary.push('Çalışan bilgileri eksik veya hatalı');
    }
    
    if (!this.isStepValid(4) && this.parkingSpots.length > 0) {
      summary.push('Park alanı bilgileri eksik veya hatalı');
    }
    
    return summary;
  }

  resetForm(): void {
    this.autoParkForm.reset();
    this.currentStep = 0;
    this.workers.clear();
    this.parkingSpots.clear();
    this.pricing.clear();
    this.addDefaultPricing(false);
  }
  // auto-park-form.component.ts - PART 7 (Pricing Methods)

  addDefaultPricing(isFree: boolean = false): void {
    this.parkingSpotTypes.forEach(spotType => {
      const pricingGroup = this.fb.group({
        id: [null],
        spotType: [spotType, Validators.required],
        pricePerMinute: [isFree ? 0 : null, [Validators.required, Validators.min(0), Validators.max(100)]]
      });

      this.pricing.push(pricingGroup);
    });
  }

  addPricing(): void {
    const pricingGroup = this.fb.group({
      id: [null],
      spotType: [ParkingSpotType.Standard, Validators.required],
      pricePerMinute: [null, [Validators.required, Validators.min(0), Validators.max(100)]]
    });

    this.pricing.push(pricingGroup);
  }

  removePricing(index: number): void {
    this.pricing.removeAt(index);
  }

  checkPricingOverlap(): boolean {
  const spotTypes = this.pricing.controls.map(control => control.get('spotType')?.value);
  const uniqueSpotTypes = [...new Set(spotTypes)];
  return spotTypes.length !== uniqueSpotTypes.length;
}

  
  suggestPricingTimes(): void {
  // Önce mevcut fiyatlandırmaları temizle
  while (this.pricing.length !== 0) {
    this.pricing.removeAt(0);
  }
  
  // Mevcut özelliklere göre önerilen fiyatlar
  const availableSpotTypes = this.getAvailableSpotTypes();
  
  // Her mevcut slot tipi için önerilen fiyat ekle
  availableSpotTypes.forEach(spotType => {
    const suggestedPrice = this.getSuggestedPriceForSpotType(spotType);
    const pricingGroup = this.fb.group({
      spotType: [spotType, [Validators.required]],
      pricePerMinute: [suggestedPrice, [Validators.required, Validators.min(0), Validators.max(100)]]
    });
    this.pricing.push(pricingGroup);
  });
}
getSuggestedPriceForSpotType(spotType: any): number {
  // Türkiye için makul dakika başı fiyatlar (TL)
  switch (spotType) {
    case this.ParkingSpotType.Standard:
      return 0.50; // Standart araç: 30 TL/saat
    case this.ParkingSpotType.Electric:
      return 0.75; // Elektrikli araç: 45 TL/saat (premium)
    case this.ParkingSpotType.DisabledCar:
      return 0.25; // Engelli araç: 15 TL/saat (indirimli)
    case this.ParkingSpotType.Motorcycle:
      return 0.25; // Motosiklet: 15 TL/saat
    case this.ParkingSpotType.Bicycle:
      return 0.08; // Bisiklet: 5 TL/saat
    case this.ParkingSpotType.Truck:
      return 1.00; // Kamyon: 60 TL/saat (büyük araç)
    default:
      return 0.50;
  }
}
  // auto-park-form.component.ts - PART 8 (Worker Methods)

  addWorker(): void {
    const workerGroup = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      surname: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      phoneNumber: ['', [Validators.required, this.phoneNumberValidator]],
      documentFile: [null, Validators.required]
    });
    
    this.workers.push(workerGroup);
  }

  removeWorker(index: number): void {
    if (this.workers.length > 0) {
      this.workers.removeAt(index);
    }
  }

  onFileSelected(event: any, index: number): void {
    const file = event.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert('Dosya boyutu 5MB\'dan büyük olamaz');
        return;
      }
      
      const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
      if (!allowedTypes.includes(file.type)) {
        alert('Sadece PDF, JPG, JPEG ve PNG dosyaları yüklenebilir');
        return;
      }
      
      this.workers.at(index).patchValue({ documentFile: file });
    }
  }
  // auto-park-form.component.ts - PART 9 (Parking Spot Methods)

  addParkingSpot(): void {
    const spotNumber = this.generateSpotNumber(); // Otomatik spot numarası
    
    const spotGroup = this.fb.group({
      spotNumber: [spotNumber, [Validators.required, this.spotNumberValidator]], // Otomatik değer
      floor: [1, [Validators.required, Validators.min(1), Validators.max(10)]],
      spotType: [ParkingSpotType.Standard, [Validators.required]], // Default Standard
      isActive: [true] // Default true
    });
    
    this.parkingSpots.push(spotGroup);
    this.cdr.detectChanges();
    console.log('Parking spot eklendi:', spotNumber, 'Toplam:', this.parkingSpots.length);
    console.log('parkingSpots.controls:', this.parkingSpots.controls);
  }
  generateParkingSpots(): void {
    const totalSpots = this.infoForm.get('totalSpots')?.value;
    
    if (!totalSpots || totalSpots <= 0) {
      alert('Lütfen önce toplam alan sayısını giriniz.');
      return;
    }
    
    if (totalSpots > 1000) {
      alert('Maksimum 1000 park alanı oluşturulabilir.');
      return;
    }

    if (this.parkingSpots.length > 0) {
      if (!confirm(`Mevcut ${this.parkingSpots.length} slot silinecek ve ${totalSpots} yeni slot oluşturulacak. Devam etmek istiyor musunuz?`)) {
        return;
      }
    }
    
    this.parkingSpots.clear();
    
    const infoValues = this.infoForm.value;
    const spotDistribution = [
      { type: ParkingSpotType.Standard, count: parseInt(infoValues.totalCarSpots) || 0 },
      { type: ParkingSpotType.Truck, count: parseInt(infoValues.totalTruckSpots) || 0 },
      { type: ParkingSpotType.Electric, count: parseInt(infoValues.totalElectricCarSpots) || 0 },
      { type: ParkingSpotType.DisabledCar, count: parseInt(infoValues.totalDisabledCarSpots) || 0 },
      { type: ParkingSpotType.Motorcycle, count: parseInt(infoValues.totalMotorcycleSpots) || 0 },
      { type: ParkingSpotType.Bicycle, count: parseInt(infoValues.totalBicycleSpots) || 0 }
    ];
    
    let spotIndex = 1;
    
    spotDistribution.forEach(distribution => {
      for (let i = 0; i < distribution.count; i++) {
        const spotNumber = this.generateSequentialSpotNumber(spotIndex);
        const floor = Math.ceil(spotIndex / 50);
        
        const spotGroup = this.fb.group({
          spotNumber: [spotNumber, [Validators.required, this.spotNumberValidator]],
          floor: [floor, [Validators.required, Validators.min(1), Validators.max(10)]],
          spotType: [distribution.type, Validators.required],
          isActive: [true] // isOccupied yerine isActive
        });
        
        this.parkingSpots.push(spotGroup);
        spotIndex++;
      }
    });
    
    console.log(`${totalSpots} adet park alanı dağılıma göre oluşturuldu.`);
  }

  clearAllParkingSpots(): void {
    if (this.parkingSpots.length === 0) {
      alert('Silinecek slot bulunmuyor.');
      return;
    }
    
    const slotCount = this.parkingSpots.length;
    if (confirm(`${slotCount} adet park slotu silinecek. Emin misiniz?`)) {
      this.parkingSpots.clear();
      console.log('Tüm park slotları silindi.');
    }
  }

  removeParkingSpot(index: number): void {
    if (this.parkingSpots.length > 0) {
      this.parkingSpots.removeAt(index);
    }
  }

  getSlotStatistics(): { 
    total: number, 
    standard: number, 
    electric: number, 
    disabled: number, 
    motorcycle: number,
    bicycle: number,
    truck: number
  } {
    const controls = this.parkingSpots.controls || [];
    console.log('getSlotStatistics çağrıldı, controls uzunluğu:', controls.length);
    
    const stats = {
      total: controls.length,
      standard: controls.filter((control: any) => 
        control.get('spotType')?.value === ParkingSpotType.Standard
      ).length,
      electric: controls.filter((control: any) => 
        control.get('spotType')?.value === ParkingSpotType.Electric
      ).length,
      disabled: controls.filter((control: any) => 
        control.get('spotType')?.value === ParkingSpotType.DisabledCar
      ).length,
      motorcycle: controls.filter((control: any) => 
        control.get('spotType')?.value === ParkingSpotType.Motorcycle
      ).length,
      bicycle: controls.filter((control: any) => 
        control.get('spotType')?.value === ParkingSpotType.Bicycle
      ).length,
      truck: controls.filter((control: any) => 
        control.get('spotType')?.value === ParkingSpotType.Truck
      ).length
    };
    
    console.log('Stats:', stats);
    return stats;
  }

  validateSlotFeatures(): boolean {
    const features = this.availableSlotFeatures;
    
    for (let i = 0; i < this.parkingSpots.length; i++) {
      const spot = this.parkingSpots.at(i).value;
      
      if (spot.spotType === ParkingSpotType.Electric && !features.hasCharging) {
        alert(`${spot.spotNumber} numaralı slotta elektrikli araç özelliği seçili ancak otoparkta şarj istasyonu özelliği yok.`);
        return false;
      }
      
      if (spot.spotType === ParkingSpotType.DisabledCar && !features.hasDisabled) {
        alert(`${spot.spotNumber} numaralı slotta engelli özelliği seçili ancak otoparkta engelli alanı özelliği yok.`);
        return false;
      }

      if (spot.spotType === ParkingSpotType.Motorcycle && !features.hasMotorcycle) {
        alert(`${spot.spotNumber} numaralı slotta motosiklet özelliği seçili ancak otoparkta motosiklet alanı özelliği yok.`);
        return false;
      }

      if (spot.spotType === ParkingSpotType.Bicycle && !features.hasBicycle) {
        alert(`${spot.spotNumber} numaralı slotta bisiklet özelliği seçili ancak otoparkta bisiklet parkı özelliği yok.`);
        return false;
      }
      if (spot.spotType === ParkingSpotType.Truck && !features.hasTruck) {
        alert(`${spot.spotNumber} numaralı slotta kamyon özelliği seçili ancak otoparkta kamyon alanı özelliği yok.`);
        return false;
      }
    }
    
    return true;
  }

  getAvailableSpotTypes(): any[] {
  const availableTypes: any[] = [];
  
  // Standart araç alanı her zaman mevcut
  availableTypes.push(this.ParkingSpotType.Standard);
  
  // Diğer tipler özellik durumuna göre eklenir
  if (this.infoForm.get('hasChargingStation')?.value) {
    availableTypes.push(this.ParkingSpotType.Electric);
  }
  
  if (this.infoForm.get('hasDisabledSlot')?.value) {
    availableTypes.push(this.ParkingSpotType.DisabledCar);
  }
  
  if (this.infoForm.get('hasMotorcycleSlot')?.value) {
    availableTypes.push(this.ParkingSpotType.Motorcycle);
  }
  
  if (this.infoForm.get('hasBicycleSlot')?.value) {
    availableTypes.push(this.ParkingSpotType.Bicycle);
  }
  
  if (this.infoForm.get('hasTruckSlot')?.value) {
    availableTypes.push(this.ParkingSpotType.Truck);
  }
  
  return availableTypes;
}
validateExistingPricing(): void {
  const availableTypes = this.getAvailableSpotTypes();
  
  // Geriye doğru git ki index karışmasın
  for (let i = this.pricing.length - 1; i >= 0; i--) {
    const pricingControl = this.pricing.at(i);
    const spotType = pricingControl.get('spotType')?.value;
    
    // Eğer bu spot type artık mevcut değilse, fiyatlandırmayı kaldır
    if (spotType && !availableTypes.includes(spotType)) {
      this.pricing.removeAt(i);
    }
  }
}
validateExistingParkingSpots(): void {
  const availableTypes = this.getAvailableSpotTypes();
  
  // Parking spot'ları kontrol et ve geçersiz olanları işaretle
  this.parkingSpots.controls.forEach((spotControl) => {
    const spotType = spotControl.get('spotType')?.value;
    
    if (spotType && !availableTypes.includes(spotType)) {
      // Spot type'ı sıfırla
      spotControl.get('spotType')?.setValue('');
    }
  });
}
  // auto-park-form.component.ts - PART 10 (Form Preparation & Submit)

  prepareCompleteFormData(): CompleteAutoParkRequest {
    const formValue = this.autoParkForm.value;
    
    const calculatedSpotCounts = this.calculateAvailableSpotsByType();
    
    const autoPark: AutoPark = {
      info: {
        name: formValue.info.name,
        address: formValue.info.address,
        parkingFloors: parseInt(formValue.info.parkingFloors),
        latitude: formValue.info.latitude ? formValue.info.latitude.toString() : '',
        longitude: formValue.info.longitude ? formValue.info.longitude.toString() : '',
        totalSpots: parseInt(formValue.info.totalSpots),
        availableSpots: calculatedSpotCounts.totalAvailable,
        
        totalBicycleSpots: parseInt(formValue.info.totalBicycleSpots) || 0,
        availableBicycleSpots: calculatedSpotCounts.bicycle,
        totalMotorcycleSpots: parseInt(formValue.info.totalMotorcycleSpots) || 0,
        availableMotorcycleSpots: calculatedSpotCounts.motorcycle,
        totalTruckSpots: parseInt(formValue.info.totalTruckSpots) || 0,
        availableTruckSpots: calculatedSpotCounts.truck,
        totalCarSpots: parseInt(formValue.info.totalCarSpots) || 0,
        availableCarSpots: calculatedSpotCounts.standard,
        totalElectricCarSpots: parseInt(formValue.info.totalElectricCarSpots) || 0,
        availableElectricCarSpots: calculatedSpotCounts.electric,
        totalDisabledCarSpots: parseInt(formValue.info.totalDisabledCarSpots) || 0,
        availableDisabledCarSpots: calculatedSpotCounts.disabled,
        
        isActive: formValue.info.isActive,
        hasChargingStation: formValue.info.hasChargingStation,
        hasCarWash: formValue.info.hasCarWash,
        hasToilet: formValue.info.hasToilet,
        hasDisabledSlot: formValue.info.hasDisabledSlot,
        hasSecurity: formValue.info.hasSecurity,
        hasMotorcycleSlot: formValue.info.hasMotorcycleSlot,
        hasBicycleSlot: formValue.info.hasBicycleSlot,
        hasMosque: formValue.info.hasMosque,
        hasTruckSlot:formValue.info.hasTruckSlot,
        isFree: formValue.info.isFree
      }
    };

    const pricing: Pricing[] = (formValue.pricing || []).map((p: any) => ({
      spotType: p.spotType,
      pricePerMinute: parseFloat(p.pricePerMinute) || 0
    }));

    const workers: CreateWorkerRequest[] = (formValue.workers || []).map((w: any) => ({
      name: w.name,
      surname: w.surname,
      phoneNumber: w.phoneNumber,
      identityDocument: w.documentFile
    }));

    const parkingSpots: ParkingSpot[] = (formValue.parkingSpots || []).map((s: any) => ({
      spotNumber: s.spotNumber,
      floor: parseInt(s.floor),
      spotType: s.spotType,
      isActive: s.isActive !== false // isOccupied yerine isActive
    }));

    return {
      autoPark,
      pricing,
      workers,
      parkingSpots
    };
  }

  calculateAvailableSpotsByType(): {
    totalAvailable: number,
    standard: number,
    electric: number,
    disabled: number,
    motorcycle: number,
    bicycle: number,
    truck: number
  } {
    const spots = this.parkingSpots.value || [];
    const activeSpots = spots.filter((s: any) => s.isActive);
    
    return {
      totalAvailable: activeSpots.length,
      standard: activeSpots.filter((s: any) => s.spotType === ParkingSpotType.Standard).length,
      electric: activeSpots.filter((s: any) => s.spotType === ParkingSpotType.Electric).length,
      disabled: activeSpots.filter((s: any) => s.spotType === ParkingSpotType.DisabledCar).length,
      motorcycle: activeSpots.filter((s: any) => s.spotType === ParkingSpotType.Motorcycle).length,
      bicycle: activeSpots.filter((s: any) => s.spotType === ParkingSpotType.Bicycle).length,
      truck: activeSpots.filter((s: any) => s.spotType === ParkingSpotType.Truck).length
    };
  }

  onSubmit(): void {
    console.log('onSubmit çağrıldı');
    console.log('Form valid:', this.autoParkForm.valid);
    
    if (this.autoParkForm.valid) {
      this.isLoading = true;
      
      const formData = this.prepareCompleteFormData();
      console.log('Complete Form Data:', formData);
      
      const hasFiles = this.hasWorkerFiles();
      console.log('Has worker files:', hasFiles);
      
      if (hasFiles) {
        // Dosya varsa FormData kullan
        const multipartFormData = this.prepareFormData();
        this.completeAutoParkService.createCompleteAutoPark(multipartFormData).subscribe({
          next: (response) => {
            this.handleSuccess(response);
          },
          error: (error) => {
            this.handleError(error);
          }
        });
      } else {
  
        const multipartFormData = this.prepareFormData();
        this.completeAutoParkService.createCompleteAutoPark(multipartFormData).subscribe({
          next: (response) => {
            this.handleSuccess(response);
          },
          error: (error) => {
            this.handleError(error);
          }
        });
      }
    } else {
      alert('Lütfen tüm gerekli alanları doldurun ve hataları düzeltin.');
      this.markAllAsTouched();
      this.showValidationErrors();
    }
  }
prepareFormData(): any {
    const formValue = this.autoParkForm.value;
    const calculatedSpotCounts = this.calculateAvailableSpotsByType();

    return {
      info: {
        name: formValue.info.name,
        address: formValue.info.address,
        parkingFloors: parseInt(formValue.info.parkingFloors),
        latitude: formValue.info.latitude ? formValue.info.latitude.toString() : '',
        longitude: formValue.info.longitude ? formValue.info.longitude.toString() : '',
        totalSpots: parseInt(formValue.info.totalSpots),
        availableSpots: calculatedSpotCounts.totalAvailable,
        
        totalBicycleSpots: parseInt(formValue.info.totalBicycleSpots) || 0,
        availableBicycleSpots: calculatedSpotCounts.bicycle,
        totalMotorcycleSpots: parseInt(formValue.info.totalMotorcycleSpots) || 0,
        availableMotorcycleSpots: calculatedSpotCounts.motorcycle,
        totalTruckSpots: parseInt(formValue.info.totalTruckSpots) || 0,
        availableTruckSpots: calculatedSpotCounts.truck,
        totalCarSpots: parseInt(formValue.info.totalCarSpots) || 0,
        availableCarSpots: calculatedSpotCounts.standard,
        totalElectricCarSpots: parseInt(formValue.info.totalElectricCarSpots) || 0,
        availableElectricCarSpots: calculatedSpotCounts.electric,
        totalDisabledCarSpots: parseInt(formValue.info.totalDisabledCarSpots) || 0,
        availableDisabledCarSpots: calculatedSpotCounts.disabled,
        
        isActive: formValue.info.isActive,
        hasChargingStation: formValue.info.hasChargingStation,
        hasCarWash: formValue.info.hasCarWash,
        hasToilet: formValue.info.hasToilet,
        hasDisabledSlot: formValue.info.hasDisabledSlot,
        hasSecurity: formValue.info.hasSecurity,
        hasMotorcycleSlot: formValue.info.hasMotorcycleSlot,
        hasBicycleSlot: formValue.info.hasBicycleSlot,
        hasMosque: formValue.info.hasMosque,
        hasTruckSlot:formValue.info.hasTruckSlot,
        isFree: formValue.info.isFree
      },
      pricing: formValue.pricing || [],
      workers: formValue.workers || [],
      parkingSpots: formValue.parkingSpots || []
    };
  }

  private hasWorkerFiles(): boolean {
    return this.workers.controls.some(worker => 
      worker.get('documentFile')?.value instanceof File
    );
  }

  private handleSuccess(response: any): void {
    this.isLoading = false;
    console.log('Otopark başarıyla oluşturuldu:', response);
    this.toastrService.success("Otopark Başarıyla Oluşturuldu", "Başarılı");
    
    if (response.data) {
      console.log(`
        Oluşturulan veriler:
        - AutoPark ID: ${response.data.autoParkId}
        - Fiyatlandırma sayısı: ${response.data.createdPricingCount}
        - Çalışan sayısı: ${response.data.createdWorkerCount}
        - Park alanı sayısı: ${response.data.createdParkingSpotsCount}
      `);
    }
    
    this.resetForm();
    this.router.navigate(['/autopark']);
  }

  private handleError(error: any): void {
    this.isLoading = false;
    console.error('Otopark oluşturulurken hata oluştu:', error);
    
    let errorMessage = "Otopark oluşturulurken hata oluştu!";
    
    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    this.toastrService.error(errorMessage, "Hata!");
  }

validateFeatureSlotRequirements(): { isValid: boolean, missingFeatures: string[] } {
  const infoValues = this.infoForm.value;
  const missingFeatures: string[] = [];
  
  // Şarj istasyonu varsa en az 1 elektrikli araç alanı olmalı
  if (infoValues.hasChargingStation && (!infoValues.totalElectricCarSpots || infoValues.totalElectricCarSpots <= 0)) {
    missingFeatures.push('Şarj istasyonu özelliği için en az 1 elektrikli araç alanı gerekli');
  }
  
  // Engelli alanı varsa en az 1 engelli araç alanı olmalı
  if (infoValues.hasDisabledSlot && (!infoValues.totalDisabledCarSpots || infoValues.totalDisabledCarSpots <= 0)) {
    missingFeatures.push('Engelli alanı özelliği için en az 1 engelli araç alanı gerekli');
  }
  
  // Motosiklet alanı varsa en az 1 motosiklet alanı olmalı
  if (infoValues.hasMotorcycleSlot && (!infoValues.totalMotorcycleSpots || infoValues.totalMotorcycleSpots <= 0)) {
    missingFeatures.push('Motosiklet alanı özelliği için en az 1 motosiklet alanı gerekli');
  }
  
  // Bisiklet parkı varsa en az 1 bisiklet alanı olmalı
  if (infoValues.hasBicycleSlot && (!infoValues.totalBicycleSpots || infoValues.totalBicycleSpots <= 0)) {
    missingFeatures.push('Bisiklet parkı özelliği için en az 1 bisiklet alanı gerekli');
  }
  
  // Kamyon alanı varsa en az 1 kamyon alanı olmalı - DÜZELTİLDİ
  if (infoValues.hasTruckSlot && (!infoValues.totalTruckSpots || infoValues.totalTruckSpots <= 0)) {
    missingFeatures.push('Kamyon alanı özelliği için en az 1 kamyon alanı gerekli');
  }
  
  return {
    isValid: missingFeatures.length === 0,
    missingFeatures
  };
}


validateParkingSpotsFeatureCompatibility(): { isValid: boolean, missingSpotTypes: string[] } {
  const infoValues = this.infoForm.value;
  const spots = this.parkingSpots.value || [];
  const missingSpotTypes: string[] = [];
  
  // Şarj istasyonu özelliği varsa en az 1 elektrikli spot olmalı
  if (infoValues.hasChargingStation) {
    const electricSpots = spots.filter((s: any) => s.spotType === ParkingSpotType.Electric);
    if (electricSpots.length === 0) {
      missingSpotTypes.push('Şarj istasyonu özelliği için en az 1 elektrikli araç slotu oluşturun');
    }
  }
  
  // Engelli alanı özelliği varsa en az 1 engelli spot olmalı
  if (infoValues.hasDisabledSlot) {
    const disabledSpots = spots.filter((s: any) => s.spotType === ParkingSpotType.DisabledCar);
    if (disabledSpots.length === 0) {
      missingSpotTypes.push('Engelli alanı özelliği için en az 1 engelli araç slotu oluşturun');
    }
  }
  
  // Motosiklet alanı özelliği varsa en az 1 motosiklet spot olmalı
  if (infoValues.hasMotorcycleSlot) {
    const motorcycleSpots = spots.filter((s: any) => s.spotType === ParkingSpotType.Motorcycle);
    if (motorcycleSpots.length === 0) {
      missingSpotTypes.push('Motosiklet alanı özelliği için en az 1 motosiklet slotu oluşturun');
    }
  }
  
  // Bisiklet parkı özelliği varsa en az 1 bisiklet spot olmalı
  if (infoValues.hasBicycleSlot) {
    const bicycleSpots = spots.filter((s: any) => s.spotType === ParkingSpotType.Bicycle);
    if (bicycleSpots.length === 0) {
      missingSpotTypes.push('Bisiklet parkı özelliği için en az 1 bisiklet slotu oluşturun');
    }
  }
  
  // Kamyon alanı özelliği varsa en az 1 kamyon spot olmalı - DÜZELTİLDİ
  if (infoValues.hasTruckSlot) {
    const truckSpots = spots.filter((s: any) => s.spotType === ParkingSpotType.Truck);
    if (truckSpots.length === 0) {
      missingSpotTypes.push('Kamyon alanı özelliği için en az 1 kamyon slotu oluşturun');
    }
  }
  
  return {
    isValid: missingSpotTypes.length === 0,
    missingSpotTypes
  };
}
} 