// auto-park-form.component.ts - LocationPickerComponent ile güncellenmiş versiyon
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { AutoParkService } from '../../services/auto-park.service';
import { CompleteAutoParkService } from '../../services/complete-auto-park.service';
import { AutoPark } from '../../models/auto-park.model';
import { Router } from '@angular/router';
import { ToastrService } from '../../services/toastr.service';
import { LocationPickerComponent } from '../location-picker/location-picker.component';

// LocationCoordinates interface'ini burada tanımlayalım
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
  
  // LocationPickerComponent referansı
  @ViewChild('locationPicker') locationPickerComponent!: LocationPickerComponent;
 
  stepTitles = [
    'Temel Bilgiler',
    'Özellikler ve Hizmetler',
    'Fiyatlandırma',
    'Çalışan Bilgileri',
    'Park Alanları'
  ];

  constructor(
    private fb: FormBuilder,
    private autoParkService: AutoParkService,
    private completeAutoParkService: CompleteAutoParkService,
    private router: Router,
    private toastrService: ToastrService
  ) {
    this.autoParkForm = this.createForm();
  }

  ngOnInit() {
    this.setupFormValidation();
  }

  Math = Math;
  parseFloat = parseFloat;
  parseInt = parseInt;
  
  // LocationPickerComponent event handlers - String olarak kaydet
  onLocationSelected(event: any): void {
    console.log('Konum seçildi (onLocationSelected):', event);
    
    // Event'ten koordinatları çıkar
    let coordinates: LocationCoordinates;
    
    if (event && typeof event === 'object') {
      // Eğer event bir coordinates objesi ise
      if (event.latitude !== undefined && event.longitude !== undefined) {
        coordinates = {
          latitude: event.latitude,
          longitude: event.longitude
        };
      }
      // Eğer event bir wrapper objesi ise (örn: {detail: coordinates})
      else if (event.detail && event.detail.latitude !== undefined) {
        coordinates = {
          latitude: event.detail.latitude,
          longitude: event.detail.longitude
        };
      }
      // Eğer farklı bir yapı ise
      else if (event.coords) {
        coordinates = {
          latitude: event.coords.latitude,
          longitude: event.coords.longitude
        };
      }
      else {
        console.warn('Beklenmeyen event formatı:', event);
        return;
      }
    } else {
      console.warn('Geçersiz event:', event);
      return;
    }
    
    // Form kontrollerine koordinatları string olarak set et
    this.infoForm.patchValue({
      latitude: coordinates.latitude.toString(),
      longitude: coordinates.longitude.toString()
    });
    
    // Form kontrollerini güncelle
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
    
    // Event'ten koordinatları çıkar
    let coordinates: LocationCoordinates;
    
    if (event && typeof event === 'object') {
      // Eğer event bir coordinates objesi ise
      if (event.latitude !== undefined && event.longitude !== undefined) {
        coordinates = {
          latitude: event.latitude,
          longitude: event.longitude
        };
      }
      // Eğer event bir wrapper objesi ise (örn: {detail: coordinates})
      else if (event.detail && event.detail.latitude !== undefined) {
        coordinates = {
          latitude: event.detail.latitude,
          longitude: event.detail.longitude
        };
      }
      // Eğer farklı bir yapı ise
      else if (event.coords) {
        coordinates = {
          latitude: event.coords.latitude,
          longitude: event.coords.longitude
        };
      }
      else {
        console.warn('Beklenmeyen event formatı:', event);
        return;
      }
    } else {
      console.warn('Geçersiz event:', event);
      return;
    }
    
    // Form kontrollerine koordinatları string olarak set et
    this.infoForm.patchValue({
      latitude: coordinates.latitude.toString(),
      longitude: coordinates.longitude.toString()
    });
    
    // Form kontrollerini güncelle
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
    
    console.log('Form güncellemesi sonrası:');
    console.log('Latitude:', this.infoForm.get('latitude')?.value);
    console.log('Longitude:', this.infoForm.get('longitude')?.value);
    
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
    // Harita hazır olduğunda yapılacak işlemler
    setTimeout(() => {
      if (map && map.invalidateSize) {
        map.invalidateSize();
      }
    }, 100);
  }

  // Google Maps'te açma
  openInGoogleMaps(): void {
    const latitude = this.infoForm.get('latitude')?.value;
    const longitude = this.infoForm.get('longitude')?.value;
    
    if (latitude && longitude) {
      const url = `https://www.google.com/maps?q=${latitude},${longitude}`;
      window.open(url, '_blank');
    }
  }

  // Koordinatları kopyalama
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

  getSelectedFeatures(): string[] {
    const features: string[] = [];
    const infoValue = this.infoForm.value;
    
    if (infoValue.isActive) features.push('Aktif');
    if (infoValue.hasChargingStation) features.push('Şarj İstasyonu');
    if (infoValue.hasCarWash) features.push('Araç Yıkama');
    if (infoValue.hasToilet) features.push('Tuvalet');
    if (infoValue.hasDisabledParking) features.push('Engelli Alanı');
    if (infoValue.hasSecurity) features.push('Güvenlik');
    if (infoValue.hasMotorcycleSlot) features.push('Motosiklet Alanı');
    if (infoValue.hasBycicleParking) features.push('Bisiklet Parkı');
    if (infoValue.isFree) features.push('Ücretsiz');
    
    return features;
  }

  createForm(): FormGroup {
    return this.fb.group({
      info: this.fb.group({
        name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
        address: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(200)]],
        // String olarak sakla, backend string bekliyor
        latitude: ['', [Validators.required, this.latitudeValidator]],
        longitude: ['', [Validators.required, this.longitudeValidator]],
        totalSpots: [null, [Validators.required, Validators.min(1), Validators.max(1000)]],
        availableSpots: [null, [Validators.required, Validators.min(0)]],
        
        isActive: [true],
        hasChargingStation: [false],
        hasCarWash: [false],
        hasToilet: [false],
        hasDisabledParking: [false],
        hasSecurity: [false],
        hasMotorcycleSlot: [false],
        hasBycicleParking: [false],
        isFree: [false]
      }, { validators: this.spotsValidator }),
      
      pricing: this.fb.array([]),
      workers: this.fb.array([]),
      parkingSpots: this.fb.array([])
    });
  }

  private updateSlotCompatibility(): void {
    const features = this.availableSlotFeatures;
    
    for (let i = 0; i < this.parkingSpots.length; i++) {
      const spotGroup = this.parkingSpots.at(i) as FormGroup;
      const currentValues = spotGroup.value;
      
      let needsUpdate = false;
      const updates: any = {};
      
      if (currentValues.isCharcingStation && !features.hasCharging) {
        updates.isCharcingStation = false;
        needsUpdate = true;
      }
      
      if (currentValues.isDisabledParking && !features.hasDisabled) {
        updates.isDisabledParking = false;
        needsUpdate = true;
      }
      
      if (needsUpdate) {
        spotGroup.patchValue(updates);
        console.log(`Slot ${currentValues.spotNumber} özellikleri güncellendi:`, updates);
      }
    }
  }

  setupFormValidation(): void {
    this.addDefaultPricing(false);
    
    // Toplam alan değiştiğinde güncelle
    this.autoParkForm.get('info.totalSpots')?.valueChanges.subscribe(value => {
      if (value !== null && value >= 0) {
        const availableSpotsControl = this.autoParkForm.get('info.availableSpots');
        availableSpotsControl?.setValidators([
          Validators.required,
          Validators.min(0),
          Validators.max(value)
        ]);
        availableSpotsControl?.updateValueAndValidity();
        
        // Eğer mevcut boş alan değeri yeni limiti aşıyorsa, sıfırla
        const currentAvailable = availableSpotsControl?.value;
        if (currentAvailable && currentAvailable > value) {
          availableSpotsControl?.setValue(value);
        }
      }
    });

    this.autoParkForm.get('info.availableSpots')?.valueChanges.subscribe(() => {
      this.autoParkForm.get('info')?.updateValueAndValidity();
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

    this.autoParkForm.get('info.hasDisabledParking')?.valueChanges.subscribe(() => {
      this.updateSlotCompatibility();
    });
  }

  addDefaultPricing(isFree: boolean = false): void {
    const defaultPricing = this.fb.group({
      id: [null],
      fromHour: ['08:00', [Validators.required, this.timeValidator]],
      toHour: ['18:00', [Validators.required, this.timeValidator]],
      price: [isFree ? 0 : null, [Validators.required, Validators.min(0), Validators.max(10000)]]
    }, { validators: this.timeRangeValidator });

    this.pricing.push(defaultPricing);
  }

  // VALIDATORS - String değerleri handle et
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
    const totalSpots = group.get('totalSpots')?.value;
    const availableSpots = group.get('availableSpots')?.value;
    
    if (totalSpots && availableSpots && parseInt(availableSpots) > parseInt(totalSpots)) {
      return { availableGreaterThanTotal: true };
    }
    
    return null;
  }

  timeValidator(control: AbstractControl): ValidationErrors | null {
    if (!control.value) return null;
    
    const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
    if (!timeRegex.test(control.value)) {
      return { invalidTime: true };
    }
    
    return null;
  }

  timeRangeValidator(group: AbstractControl): ValidationErrors | null {
    const fromHour = group.get('fromHour')?.value;
    const toHour = group.get('toHour')?.value;
    
    if (!fromHour || !toHour) return null;
    
    const start = new Date(`2000-01-01T${fromHour}:00`);
    const end = new Date(`2000-01-01T${toHour}:00`);
    
    if (start >= end) {
      return { invalidTimeRange: true };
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

  // NAVİGASYON METODLARİ
  nextStep(): void {
    console.log('nextStep çağrıldı, currentStep:', this.currentStep);
    console.log('Form valid durumu:', this.autoParkForm.valid);
    console.log('Mevcut adım valid durumu:', this.validateCurrentStep());
    
    if (this.currentStep < this.totalSteps - 1) {
      if (this.validateCurrentStep()) {
        let nextStep = this.currentStep + 1;
        
        // Ücretsiz ise fiyatlandırma adımını atla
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

  // ADIM VALİDASYONU
  isStepValid(step: number): boolean {
    console.log(`isStepValid çağrıldı, step: ${step}`);
    
    switch (step) {
      case 0: // Temel Bilgiler
        const infoValid = this.infoForm.valid;
        console.log('Info form valid:', infoValid);
        console.log('Info form errors:', this.infoForm.errors);
        console.log('Latitude valid:', this.infoForm.get('latitude')?.valid);
        console.log('Longitude valid:', this.infoForm.get('longitude')?.valid);
        console.log('Latitude value:', this.infoForm.get('latitude')?.value);
        console.log('Longitude value:', this.infoForm.get('longitude')?.value);
        return infoValid;
        
      case 1: // Özellikler ve Hizmetler
        return true; // Bu adımda validasyon yok
        
      case 2: // Fiyatlandırma
        if (this.isFreeParkingSelected()) {
          return true;
        }
        const pricingValid = this.pricing.valid && this.pricing.length > 0;
        console.log('Pricing valid:', pricingValid);
        return pricingValid;
        
      case 3: // Çalışan Bilgileri
        const workersValid = this.workers.length === 0 || this.workers.valid;
        console.log('Workers valid:', workersValid);
        return workersValid;
        
      case 4: // Park Alanları
        const spotsValid = this.parkingSpots.length === 0 || this.parkingSpots.valid;
        console.log('Spots valid:', spotsValid);
        return spotsValid;
        
      default:
        return false;
    }
  }

  validateCurrentStep(): boolean {
    console.log('validateCurrentStep çağrıldı, currentStep:', this.currentStep);
    
    if (this.currentStep === 0) {
      // Temel alanları kontrol et
      const nameValid = this.infoForm.get('name')?.valid;
      const addressValid = this.infoForm.get('address')?.valid;
      const latControl = this.infoForm.get('latitude');
      const lngControl = this.infoForm.get('longitude');
      const latValue = latControl?.value;
      const lngValue = lngControl?.value;
      
      console.log('Name valid:', nameValid);
      console.log('Address valid:', addressValid);
      console.log('Latitude valid:', latControl?.valid, 'Value:', latValue);
      console.log('Longitude valid:', lngControl?.valid, 'Value:', lngValue);
      
      // Name kontrolü
      if (!nameValid) {
        this.toastrService.error('Lütfen otopark adını giriniz', 'Eksik Bilgi');
        return false;
      }
      
      // Address kontrolü
      if (!addressValid) {
        this.toastrService.error('Lütfen adres bilgisini giriniz', 'Eksik Bilgi');
        return false;
      }
      
      // Latitude kontrolü
      if (!latValue) {
        this.toastrService.error('Lütfen haritadan konum seçiniz (Enlem)', 'Konum Gerekli');
        latControl?.setErrors({ required: true });
        latControl?.markAsTouched();
        return false;
      }
      
      // Longitude kontrolü
      if (!lngValue) {
        this.toastrService.error('Lütfen haritadan konum seçiniz (Boylam)', 'Konum Gerekli');
        lngControl?.setErrors({ required: true });
        lngControl?.markAsTouched();
        return false;
      }
      
      // Koordinat geçerliliği kontrolü
      if (!this.isValidCoordinates(latValue, lngValue)) {
        this.toastrService.error('Seçilen koordinatlar geçerli değil', 'Konum Hatası');
        return false;
      }
      
      // Tüm validasyonlar geçtiyse info form'un genel durumunu kontrol et
      const infoFormValid = this.infoForm.valid;
      console.log('Info form final valid:', infoFormValid);
      
      return infoFormValid;
    }
    
    const isValid = this.isStepValid(this.currentStep);
    
    if (this.currentStep === 4 && isValid && this.parkingSpots.length > 0) {
      return this.validateSlotFeatures();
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

  markCurrentStepAsTouched(): void {
    switch (this.currentStep) {
      case 0:
        this.markFormGroupTouched(this.infoForm);
        break;
      case 1:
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

  showValidationErrors(): void {
    const firstErrorElement = document.querySelector('.error');
    if (firstErrorElement) {
      firstErrorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // PRİCİNG METODLARİ
  addPricing(): void {
    const pricingGroup = this.fb.group({
      id: [null],
      fromHour: ['', [Validators.required, this.timeValidator]],
      toHour: ['', [Validators.required, this.timeValidator]],
      price: [null, [Validators.required, Validators.min(0), Validators.max(10000)]]
    }, { validators: this.timeRangeValidator });

    this.pricing.push(pricingGroup);
  }

  removePricing(index: number): void {
    this.pricing.removeAt(index);
  }

  checkPricingOverlap(): boolean {
    const pricingRules = this.pricing.value;
    
    for (let i = 0; i < pricingRules.length; i++) {
      for (let j = i + 1; j < pricingRules.length; j++) {
        const rule1 = pricingRules[i];
        const rule2 = pricingRules[j];
        
        if (!rule1.isActive || !rule2.isActive) continue;
        
        const start1 = new Date(`2000-01-01T${rule1.startTime}:00`);
        const end1 = new Date(`2000-01-01T${rule1.endTime}:00`);
        const start2 = new Date(`2000-01-01T${rule2.startTime}:00`);
        const end2 = new Date(`2000-01-01T${rule2.endTime}:00`);
        
        if ((start1 < end2 && end1 > start2)) {
          return true;
        }
      }
    }
    
    return false;
  }
  
  suggestPricingTimes(): void {
    const suggestions = [
      { fromHour: '06:00', toHour: '09:00', name: 'Sabah Yoğun' },
      { fromHour: '09:00', toHour: '17:00', name: 'Gündüz Normal' },
      { fromHour: '17:00', toHour: '20:00', name: 'Akşam Yoğun' },
      { fromHour: '20:00', toHour: '06:00', name: 'Gece İndirimli' }
    ];
    
    if (confirm('Önerilen saat dilimlerini eklemek istiyor musunuz?')) {
      this.pricing.clear();
      
      suggestions.forEach(suggestion => {
        const pricingGroup = this.fb.group({
          id: [null],
          fromHour: [suggestion.fromHour, [Validators.required, this.timeValidator]],
          toHour: [suggestion.toHour, [Validators.required, this.timeValidator]],
          price: [null, [Validators.required, Validators.min(0), Validators.max(10000)]]
        }, { validators: this.timeRangeValidator });
        
        this.pricing.push(pricingGroup);
      });
    }
  }

  // WORKER METODLARİ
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

  // PARKING SPOT METODLARİ
  addParkingSpot(): void {
    const spotNumber = this.generateSpotNumber();
    const spotGroup = this.fb.group({
      spotNumber: [spotNumber, [Validators.required, this.spotNumberValidator]],
      isOccupied: [false],
      isCharcingStation: [false],
      isDisabledParking: [false]
    });
    
    this.parkingSpots.push(spotGroup);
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
    
    for (let i = 1; i <= totalSpots; i++) {
      const spotNumber = this.generateSequentialSpotNumber(i);
      
      const spotGroup = this.fb.group({
        spotNumber: [spotNumber, [Validators.required, this.spotNumberValidator]],
        isOccupied: [false],
        isCharcingStation: [false],
        isDisabledParking: [false]
      });
      
      this.parkingSpots.push(spotGroup);
    }
    
    console.log(`${totalSpots} adet normal park alanı oluşturuldu.`);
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

  getSlotStatistics(): { 
    total: number, 
    normal: number, 
    charging: number, 
    disabled: number, 
    both: number 
  } {
    const spots = this.parkingSpots.value || [];
    
    return {
      total: spots.length,
      normal: spots.filter((s: any) => !s.isCharcingStation && !s.isDisabledParking).length,
      charging: spots.filter((s: any) => s.isCharcingStation && !s.isDisabledParking).length,
      disabled: spots.filter((s: any) => !s.isCharcingStation && s.isDisabledParking).length,
      both: spots.filter((s: any) => s.isCharcingStation && s.isDisabledParking).length
    };
  }

  validateSlotFeatures(): boolean {
    const features = this.availableSlotFeatures;
    
    for (let i = 0; i < this.parkingSpots.length; i++) {
      const spot = this.parkingSpots.at(i).value;
      
      if (spot.isCharcingStation && !features.hasCharging) {
        alert(`${spot.spotNumber} numaralı slotta şarj özelliği seçili ancak otoparkta şarj istasyonu özelliği yok.`);
        return false;
      }
      
      if (spot.isDisabledParking && !features.hasDisabled) {
        alert(`${spot.spotNumber} numaralı slotta engelli özelliği seçili ancak otoparkta engelli alanı özelliği yok.`);
        return false;
      }
    }
    
    return true;
  }

  removeParkingSpot(index: number): void {
    if (this.parkingSpots.length > 0) {
      this.parkingSpots.removeAt(index);
    }
  }

  generateSpotNumber(): string {
    const currentCount = this.parkingSpots.length + 1;
    return `A${currentCount}`;
  }

  generateSequentialSpotNumber(index: number): string {
    const lettersPerGroup = 26;
    const letterIndex = Math.floor((index - 1) / lettersPerGroup);
    const numberInGroup = ((index - 1) % lettersPerGroup) + 1;
    
    const letter = String.fromCharCode(65 + letterIndex);
    return `${letter}${numberInGroup}`;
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

  // VALİDASYON HELPER METODLARİ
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
      if (infoGroup.errors?.['availableGreaterThanTotal']) {
        if (fieldName === 'availableSpots') {
          return 'Boş alan sayısı toplam alandan fazla olamaz';
        }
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
      if (errors['invalidTime']) return 'Geçerli bir saat formatı giriniz (HH:MM)';
      if (errors['invalidTimeRange']) return 'Başlangıç saati bitiş saatinden önce olmalıdır';
    }
    
    return '';
  }

  // FORM HAZIRLIK VE SUBMIT
  prepareCompleteFormData(): any {
    const formValue = this.autoParkForm.value;
    
    return {
      info: {
        name: formValue.info.name,
        address: formValue.info.address,
        // Backend string bekliyor, string olarak gönder
        latitude: formValue.info.latitude ? formValue.info.latitude.toString() : '',
        longitude: formValue.info.longitude ? formValue.info.longitude.toString() : '',
        totalSpots: parseInt(formValue.info.totalSpots),
        availableSpots: parseInt(formValue.info.availableSpots),
        isActive: formValue.info.isActive,
        hasChargingStation: formValue.info.hasChargingStation,
        hasCarWash: formValue.info.hasCarWash,
        hasToilet: formValue.info.hasToilet,
        hasDisabledParking: formValue.info.hasDisabledParking,
        hasSecurity: formValue.info.hasSecurity,
        hasMotorcycleSlot: formValue.info.hasMotorcycleSlot,
        hasBycicleParking: formValue.info.hasBycicleParking,
        isFree: formValue.info.isFree
      },
      pricing: formValue.pricing || [],
      workers: formValue.workers || [],
      parkingSpots: formValue.parkingSpots || []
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
    
    return {
      info: {
        name: formValue.info.name,
        address: formValue.info.address,
        // Latitude ve longitude'u string olarak gönder
        latitude: formValue.info.latitude ? formValue.info.latitude.toString() : '',
        longitude: formValue.info.longitude ? formValue.info.longitude.toString() : '',
        totalSpots: parseInt(formValue.info.totalSpots),
        availableSpots: parseInt(formValue.info.availableSpots),
        isActive: formValue.info.isActive,
        hasChargingStation: formValue.info.hasChargingStation,
        hasCarWash: formValue.info.hasCarWash,
        hasToilet: formValue.info.hasToilet,
        hasDisabledParking: formValue.info.hasDisabledParking,
        hasSecurity: formValue.info.hasSecurity,
        hasMotorcycleSlot: formValue.info.hasMotorcycleSlot,
        hasBycicleParking: formValue.info.hasBycicleParking,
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

  markAllAsTouched(): void {
    this.autoParkForm.markAllAsTouched();
  }

  resetForm(): void {
    this.autoParkForm.reset();
    this.currentStep = 0;
    this.workers.clear();
    this.parkingSpots.clear();
    this.pricing.clear();
    this.addDefaultPricing(false);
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

  get availableSlotFeatures(): { hasCharging: boolean, hasDisabled: boolean } {
    const infoFormValue = this.infoForm.value;
    return {
      hasCharging: infoFormValue.hasChargingStation || false,
      hasDisabled: infoFormValue.hasDisabledParking || false
    };
  }
}