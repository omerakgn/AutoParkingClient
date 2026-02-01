// auto-park-form.component.ts (Ana Container)
import { Component, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup, FormArray, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { AutoParkService } from '../../../services/auto-park.service';
import { CompleteAutoParkService } from '../../../services/complete-auto-park.service';
import { AutoPark, AutoParkInfo } from '../../../models/auto-park.model';
import { ParkingSpot } from '../../../models/parkingSpot';
import { Worker } from '../../../models/worker';
import { Pricing } from '../../../models/pricing';
import { CompleteAutoParkRequest } from '../../../models/requests/complete-autopark-request.model';
import { CreateWorkerRequest } from '../../../models/requests/create-worker-request.model';
import { ParkingSpotType } from '../../../enums/parkingspottype';
import { ActivatedRoute, Router } from '@angular/router';
import { ToastrService } from '../../../services/toastr.service';
import { LocationPickerComponent } from '../location-picker/location-picker.component';
import { ChangeDetectorRef } from '@angular/core';
import { ConfirmDialogService } from '../../../services/confirm-dialog.service';
import { BasicInfoStepComponent } from './steps/basic-info-step/basic-info-step.component';
import { NgxSpinnerService } from 'ngx-spinner';
import { DeleteConfirmDialogComponent } from '../../../shared/dialogs/delete-confirm-dialog/delete-confirm-dialog.component';
import { MatDialog } from '@angular/material/dialog';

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
  
  selectedParkingLotImages: File[] = [];
  photos: any[] = [];

  autoParkId: string | null = null;
  isEditMode = false;
  originalAutoParkData: any = null;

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
   @ViewChild('basicInfoStep') basicInfoStepComponent!: BasicInfoStepComponent;
  stepTitles = [
    'Temel Bilgiler',
    'Özellikler ve Alan Dağılımı',
    'Fiyatlandırma',
    'Personel Bilgileri',
    'Park Alanları'
  ];

  constructor(
    private fb: FormBuilder,
    private autoParkService: AutoParkService,
    private completeAutoParkService: CompleteAutoParkService,
    private router: Router,
    private route: ActivatedRoute,
    private toastrService: ToastrService,
    private cdr: ChangeDetectorRef,
    private confirmService: ConfirmDialogService,
    private spinner: NgxSpinnerService,
    private dialog: MatDialog
  ) {
    this.autoParkForm = this.createForm();
  }

  ngOnInit() {
    this.setupFormValidation();
    this.checkRouteParams();
  }

  Math = Math;
  parseFloat = parseFloat;
  parseInt = parseInt;

   createForm(): FormGroup {
    return this.fb.group({
      info: this.fb.group({
        name: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(100)]],
        address: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(200)]],
        city: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]], 
        district: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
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


  onPhotosChanged(photos: any[]): void {
   
    this.photos = photos;
    this.selectedParkingLotImages = photos.map(photo => photo.file).filter(file => file);
    
    if (this.selectedParkingLotImages.length > 0) {
     
    }
  }

  onPhotoUploaded(photo: any): void {
    console.log('📸 Ana Component: Yeni fotoğraf yüklendi:', photo.name);
    // Photo component kendi state'ini yönetiyor
  }

  onPhotoRemoved(index: number): void {
    console.log('📸 Ana Component: Fotoğraf silindi, index:', index);
    // Photo component kendi state'ini yönetiyor
  }

  onMainPhotoChanged(index: number): void {
    console.log('📸 Ana Component: Vitrin fotoğrafı değişti, index:', index);
    if (this.selectedParkingLotImages.length > 0) {
      this.toastrService.info(`Ana fotoğraf: ${this.selectedParkingLotImages[0]?.name}`, 'Vitrin Fotoğrafı Güncellendi');
    }
  }

  onPhotosReordered(photos: any[]): void {
    console.log('🔄 Ana Component: Fotoğraf sırası değişti!');
    console.log('🔄 Ana Component: Yeni sıralama:', photos.map((p, i) => `${i + 1}. ${p.name}`));
    
    this.photos = photos;
    this.selectedParkingLotImages = photos.map(photo => photo.file).filter(file => file);
    
    if (this.selectedParkingLotImages.length > 0) {
      console.log('🔄 Ana Component: Yeni ana fotoğraf:', this.selectedParkingLotImages[0]?.name || 'Yok');
      this.toastrService.info(`Ana fotoğraf: ${this.selectedParkingLotImages[0]?.name}`, 'Sıralama Güncellendi');
    }
  }

  // Helper metod
  private formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  setupFormValidation(): void {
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
      this.updatePricingBasedOnFeatures();
    });

    this.autoParkForm.get('info.hasDisabledSlot')?.valueChanges.subscribe(() => {
      this.updateSlotCompatibility();
      this.updatePricingBasedOnFeatures();
    });

    this.autoParkForm.get('info.hasMotorcycleSlot')?.valueChanges.subscribe(() => {
      this.updateSlotCompatibility();
      this.updatePricingBasedOnFeatures();
    });

    this.autoParkForm.get('info.hasBicycleSlot')?.valueChanges.subscribe(() => {
      this.updateSlotCompatibility();
      this.updatePricingBasedOnFeatures();
    });
    
    this.autoParkForm.get('info.hasTruckSlot')?.valueChanges.subscribe(() => {
      this.updateSlotCompatibility();
      this.updatePricingBasedOnFeatures();
    });
  }

  private updatePricingBasedOnFeatures(): void {
    if (this.isFreeParkingSelected()) {
      return;
    }

    const availableTypes = this.getAvailableSpotTypes();
    const currentPricingTypes = this.pricing.controls.map(control => 
      control.get('spotType')?.value
    ).filter(type => type);

    for (let i = this.pricing.length - 1; i >= 0; i--) {
      const pricingControl = this.pricing.at(i);
      const spotType = pricingControl.get('spotType')?.value;
      
      if (spotType && !availableTypes.includes(spotType)) {
        this.pricing.removeAt(i);
      }
    }

    availableTypes.forEach(spotType => {
      const exists = this.pricing.controls.some(control => 
        control.get('spotType')?.value === spotType
      );
      
      if (!exists) {
        const pricingGroup = this.fb.group({
          id: [null],
          spotType: [spotType, Validators.required],
          pricePerMinute: [null, [Validators.required, Validators.min(0), Validators.max(100)]]
        });
        this.pricing.push(pricingGroup);
      }
    });
  }

  // =============================================
  // GETTERS
  // =============================================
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
  get mainPhotoInfo(): string {
  if (this.selectedParkingLotImages.length === 0) {
    return 'Henüz fotoğraf yüklenmedi';
  }
  return `Ana fotoğraf: ${this.selectedParkingLotImages[0].name}`;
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
      hasTruck: infoFormValue.hasTruckSlot || false
    };
  }

  // =============================================
  // STEP COMPONENT EVENT HANDLERS
  // =============================================
  
  // BasicInfoStep'ten gelen eventler
  onBasicInfoValidated(isValid: boolean): void {
    // Event handler sadece bilgi alır, nextStep() otomatik çağrılmaz
    console.log('Basic info validation:', isValid);
  }

  onLocationUpdated(coordinates: LocationCoordinates): void {
    this.infoForm.patchValue({
      latitude: coordinates.latitude,
      longitude: coordinates.longitude
    });
  }

  // FeaturesStep'ten gelen eventler
  onFeaturesValidated(isValid: boolean): void {
    console.log('Features validation:', isValid);
  }

  onFeatureChanged(): void {
    this.validateExistingPricing();
    this.validateExistingParkingSpots();
    this.updateSlotCompatibility();
  }

  // PricingStep'ten gelen eventler
  onPricingValidated(isValid: boolean): void {
    console.log('Pricing validation:', isValid);
  }

  // WorkersStep'ten gelen eventler
  onWorkersValidated(isValid: boolean): void {
    console.log('Workers validation:', isValid);
  }

  // ParkingSpotsStep'ten gelen eventler
  onParkingSpotsValidated(isValid: boolean): void {
    if (isValid) {
      this.onSubmit();
    }
  }

  // =============================================
  // HELPER METHODS (Mevcut metodlarınız)
  // =============================================
  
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
    if (infoValue.hasTruckSlot) features.push('Kamyon Alanı');
    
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

  // =============================================
  // NAVIGATION METHODS
  // =============================================
  nextStep(): void {
    if (this.currentStep < this.totalSteps - 1) {
      if (this.validateCurrentStep()) {
        let nextStep = this.currentStep + 1;
        
        if (nextStep === 2 && this.isFreeParkingSelected()) {
          nextStep = 3;
        }
        
        this.currentStep = nextStep;
        this.scrollToTop();
      } else {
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
        
        // Edit modunda step değiştiğinde veriyi yükle
        if (this.isEditMode) {
          this.loadStepData();
        }
        
        if (step === 0) {
          setTimeout(() => {
            if (this.basicInfoStepComponent) {
              this.basicInfoStepComponent.checkAndRestoreLocationMarker();
            }
          }, 100);
        }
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
  switch (step) {
    case 0:
      const basicFieldsValid = 
        this.infoForm.get('name')?.valid &&
        this.infoForm.get('address')?.valid &&
        this.infoForm.get('city')?.valid && 
        this.infoForm.get('district')?.valid &&
        this.infoForm.get('parkingFloors')?.valid &&
        this.infoForm.get('latitude')?.valid &&
        this.infoForm.get('longitude')?.valid &&
        this.infoForm.get('totalSpots')?.valid;
      
      return !!basicFieldsValid;
      
    case 1:
      const distributionStatus = this.getSpotDistributionStatus();
      const featureSlotRequirements = this.validateFeatureSlotRequirements();
      
      return distributionStatus.isValid && featureSlotRequirements.isValid;
      
    case 2:
      if (this.isFreeParkingSelected()) {
        return true;
      }
      // ✅ DÜZELTME: Fiyatlandırma validasyonu güçlendirildi
      const pricingValid = this.pricing.valid && this.pricing.length > 0;
      const allRequiredTypesHavePrice = this.validateAllSpotTypesHavePricing();
      return pricingValid && allRequiredTypesHavePrice;
      
    case 3:
      const workersValid = this.workers.length === 0 || this.workers.valid;
      return workersValid;
      
    case 4:
      const spotsValid = this.parkingSpots.length === 0 || this.parkingSpots.valid;
      const spotsFeatureCompatibility = this.validateParkingSpotsFeatureCompatibility();
      
      return spotsValid && spotsFeatureCompatibility.isValid;
      
    default:
      return false;
  }
}


private saveCurrentStepData(): void {
  console.log(`💾 Saving data for step ${this.currentStep}`);
  
  switch (this.currentStep) {
    case 0:
      // Basic info step'teki verileri kaydet
      this.saveBasicInfoData();
      break;
    case 1:
      // Features step'teki verileri kaydet
      this.saveFeaturesData();
      break;
    case 2:
      // Pricing step'teki verileri kaydet
      this.savePricingData();
      break;
    case 3:
      // Workers step'teki verileri kaydet
      this.saveWorkersData();
      break;
    case 4:
      // Parking spots step'teki verileri kaydet
      this.saveParkingSpotsData();
      break;
  }
}

private loadStepData(): void {
  console.log(`📂 Loading data for step ${this.currentStep}`);
  
  setTimeout(() => {
    switch (this.currentStep) {
      case 0:
        // Basic info step'e veri yükle
        this.loadBasicInfoData();
        break;
      case 1:
        // Features step'e veri yükle
        this.loadFeaturesData();
        break;
      case 2:
        // Pricing step'e veri yükle
        this.loadPricingData();
        break;
      case 3:
        // Workers step'e veri yükle
        this.loadWorkersData();
        break;
      case 4:
        // Parking spots step'e veri yükle
        this.loadParkingSpotsData();
        break;
    }
  }, 100);
}

private saveBasicInfoData(): void {
  console.log('💾 BasicInfo: Fotoğraf ve konum verileri kaydediliyor...');
  
  // Fotoğraf verileri zaten this.photos ve this.selectedParkingLotImages'da
  // Konum verileri zaten form'da
  
  console.log('💾 BasicInfo: Kaydedilen veri:', {
    photos: this.photos.length,
    images: this.selectedParkingLotImages.length,
    lat: this.infoForm.get('latitude')?.value,
    lng: this.infoForm.get('longitude')?.value
  });
}

private loadBasicInfoData(): void {
  console.log('📂 BasicInfo: Fotoğraf ve konum verileri yükleniyor...');
  
  // ViewChild component'e erişebilmek için setTimeout kullan
  setTimeout(() => {
    if (this.basicInfoStepComponent) {
      // Fotoğrafları basic info step'e set et
      if (this.photos.length > 0) {
        this.basicInfoStepComponent.setPhotos(this.photos);
        console.log('📂 BasicInfo: Fotoğraflar yüklendi:', this.photos.length);
      }
      
      // Konum verilerini basic info step'e set et
      const lat = this.infoForm.get('latitude')?.value;
      const lng = this.infoForm.get('longitude')?.value;
      
      if (lat && lng) {
        this.basicInfoStepComponent.setLocation(parseFloat(lat), parseFloat(lng));
        console.log('📂 BasicInfo: Konum yüklendi:', { lat, lng });
      }
    }
  }, 200);
}

private saveFeaturesData(): void {
  // Features step için özel kaydetme işlemi (varsa)
  console.log('💾 Features: Veri kaydediliyor...');
}

private loadFeaturesData(): void {
  // Features step için özel yükleme işlemi (varsa)
  console.log('📂 Features: Veri yükleniyor...');
}

private savePricingData(): void {
  // Pricing step için özel kaydetme işlemi (varsa)
  console.log('💾 Pricing: Veri kaydediliyor...');
}

private loadPricingData(): void {
  // Pricing step için özel yükleme işlemi (varsa)
  console.log('📂 Pricing: Veri yükleniyor...');
}

private saveWorkersData(): void {
  // Workers step için özel kaydetme işlemi (varsa)
  console.log('💾 Workers: Veri kaydediliyor...');
}

private loadWorkersData(): void {
  // Workers step için özel yükleme işlemi (varsa)
  console.log('📂 Workers: Veri yükleniyor...');
}

private saveParkingSpotsData(): void {
  // Parking spots step için özel kaydetme işlemi (varsa)
  console.log('💾 ParkingSpots: Veri kaydediliyor...');
}

private loadParkingSpotsData(): void {
  // Parking spots step için özel yükleme işlemi (varsa)
  console.log('📂 ParkingSpots: Veri yükleniyor...');
}

// ✅ YENİ METOD: Tüm spot türleri için fiyatlandırma var mı kontrol et
private validateAllSpotTypesHavePricing(): boolean {
  if (this.isFreeParkingSelected()) {
    return true;
  }

  const availableTypes = this.getAvailableSpotTypes();
  const pricedTypes = this.pricing.controls
    .map(control => control.get('spotType')?.value)
    .filter(type => type);

  // Her mevcut spot türü için fiyatlandırma yapılmış mı?
  return availableTypes.every(type => pricedTypes.includes(type));
}

  validateCurrentStep(): boolean {
  if (this.currentStep === 0) {
    const nameValid = this.infoForm.get('name')?.valid;
    const addressValid = this.infoForm.get('address')?.valid;
    const cityValid = this.infoForm.get('city')?.valid;
    const districtValid = this.infoForm.get('district')?.valid; 
    const latControl = this.infoForm.get('latitude');
    const lngControl = this.infoForm.get('longitude');
    const latValue = latControl?.value;
    const lngValue = lngControl?.value;
    const totalSpotsValid = this.infoForm.get('totalSpots')?.valid;
    
    if (!nameValid) {
      this.toastrService.error('Lütfen otopark adını giriniz', 'Eksik Bilgi');
      return false;
    }
    
    if (!addressValid) {
      this.toastrService.error('Lütfen adres bilgisini giriniz', 'Eksik Bilgi');
      return false;
    }
        if (!cityValid) {
      this.toastrService.error('Lütfen şehir bilgisini giriniz', 'Eksik Bilgi');
      return false;
    }
    
    if (!districtValid) {
      this.toastrService.error('Lütfen ilçe bilgisini giriniz', 'Eksik Bilgi');
      return false;
    }
    
    if (!totalSpotsValid) {
      this.toastrService.error('Lütfen toplam alan sayısını giriniz', 'Eksik Bilgi');
      return false;
    }
    
    if (!latValue && latValue) {
      this.toastrService.error('Lütfen haritadan konum seçiniz', 'Konum Gerekli');
      latControl?.setErrors({ required: true });
      latControl?.markAsTouched();
      return false;
    }
    
 
    
    if (!this.isValidCoordinates(latValue, lngValue)) {
      this.toastrService.error('Geçerli bir konum bilgisi gerekmektedir', 'Konum Hatası');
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

  // ✅ DÜZELTME: Fiyatlandırma step validasyonu güçlendirildi
  if (this.currentStep === 2) {
    if (this.isFreeParkingSelected()) {
      return true;
    }

    // Fiyatlandırma formu geçerli mi?
    if (!this.pricing.valid) {
      this.toastrService.error('Lütfen fiyatlandırma bilgilerini eksiksiz giriniz', 'Fiyatlandırma Hatası');
      return false;
    }

    // En az bir fiyatlandırma var mı?
    if (this.pricing.length === 0) {
      this.toastrService.error('Lütfen en az bir fiyatlandırma kuralı ekleyiniz', 'Fiyatlandırma Eksik');
      return false;
    }

    // Tüm spot türleri için fiyatlandırma yapılmış mı?
    if (!this.validateAllSpotTypesHavePricing()) {
      const availableTypes = this.getAvailableSpotTypes();
      const pricedTypes = this.pricing.controls
        .map(control => control.get('spotType')?.value)
        .filter(type => type);
      
      const missingTypes = availableTypes.filter(type => !pricedTypes.includes(type));
      const missingTypeNames = missingTypes.map(type => this.getSpotTypeLabel(type)).join(', ');
      
      this.toastrService.error(
        `Şu alan türleri için fiyatlandırma eksik: ${missingTypeNames}`, 
        'Eksik Fiyatlandırma'
      );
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

  // =============================================
  // VALIDATORS (Mevcut validatorlarınız)
  // =============================================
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
    
    const phoneRegex = /^[5][0-9]{9}$/;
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
  emailValidator(control: AbstractControl): ValidationErrors | null {
  if (!control.value) return null;
  
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  if (!emailRegex.test(control.value)) {
    return { invalidEmail: true };
  }
  
  return null;
}

  // =============================================
  // VALIDATION HELPER METHODS
  // =============================================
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

  validateFeatureSlotRequirements(): { isValid: boolean, missingFeatures: string[] } {
    const infoValues = this.infoForm.value;
    const missingFeatures: string[] = [];
    
    if (infoValues.hasChargingStation && (!infoValues.totalElectricCarSpots || infoValues.totalElectricCarSpots <= 0)) {
      missingFeatures.push('Şarj istasyonu özelliği için en az 1 elektrikli araç alanı gerekli');
    }
    
    if (infoValues.hasDisabledSlot && (!infoValues.totalDisabledCarSpots || infoValues.totalDisabledCarSpots <= 0)) {
      missingFeatures.push('Engelli alanı özelliği için en az 1 engelli araç alanı gerekli');
    }
    
    if (infoValues.hasMotorcycleSlot && (!infoValues.totalMotorcycleSpots || infoValues.totalMotorcycleSpots <= 0)) {
      missingFeatures.push('Motosiklet alanı özelliği için en az 1 motosiklet alanı gerekli');
    }
    
    if (infoValues.hasBicycleSlot && (!infoValues.totalBicycleSpots || infoValues.totalBicycleSpots <= 0)) {
      missingFeatures.push('Bisiklet parkı özelliği için en az 1 bisiklet alanı gerekli');
    }
    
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
    
    if (infoValues.hasChargingStation) {
      const electricSpots = spots.filter((s: any) => s.spotType === ParkingSpotType.Electric);
      if (electricSpots.length === 0) {
        missingSpotTypes.push('Şarj istasyonu özelliği için en az 1 elektrikli araç slotu oluşturun');
      }
    }
    
    if (infoValues.hasDisabledSlot) {
      const disabledSpots = spots.filter((s: any) => s.spotType === ParkingSpotType.DisabledCar);
      if (disabledSpots.length === 0) {
        missingSpotTypes.push('Engelli alanı özelliği için en az 1 engelli araç slotu oluşturun');
      }
    }
    
    if (infoValues.hasMotorcycleSlot) {
      const motorcycleSpots = spots.filter((s: any) => s.spotType === ParkingSpotType.Motorcycle);
      if (motorcycleSpots.length === 0) {
        missingSpotTypes.push('Motosiklet alanı özelliği için en az 1 motosiklet slotu oluşturun');
      }
    }
    
    if (infoValues.hasBicycleSlot) {
      const bicycleSpots = spots.filter((s: any) => s.spotType === ParkingSpotType.Bicycle);
      if (bicycleSpots.length === 0) {
        missingSpotTypes.push('Bisiklet parkı özelliği için en az 1 bisiklet slotu oluşturun');
      }
    }
    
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
  getCurrentLatitude(): number | null {
    const lat = this.infoForm.get('latitude')?.value;
    return lat ? parseFloat(lat) : null;
  }

  getCurrentLongitude(): number | null {
    const lng = this.infoForm.get('longitude')?.value;
    return lng ? parseFloat(lng) : null;
  }

  // =============================================
  // UTILITY METHODS
  // =============================================
  scrollToTop(): void {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  showValidationErrors(): void {
    const firstErrorElement = document.querySelector('.error');
    if (firstErrorElement) {
      firstErrorElement.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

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

  isStepCompleted(step: number): boolean {
    return this.isStepValid(step);
  }

  private isValidCoordinates(lat: number | string, lng: number | string): boolean {
    const latNum = typeof lat === 'string' ? parseFloat(lat) : lat;
    const lngNum = typeof lng === 'string' ? parseFloat(lng) : lng;
    
    return !isNaN(latNum) && !isNaN(lngNum) && 
           latNum >= -90 && latNum <= 90 && 
           lngNum >= -180 && lngNum <= 180;
  }

  // =============================================
  // ERROR HANDLING METHODS
  // =============================================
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
      if (errors['invalidEmail']) return 'Geçerli bir e-posta adresi giriniz';
    }
    
    return '';
  }

  // =============================================
  // LOCATION PICKER METHODS
  // =============================================
  onLocationSelected(event: any): void {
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
      latitude: coordinates.latitude,
      longitude: coordinates.longitude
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
      latitude: coordinates.latitude,
      longitude: coordinates.longitude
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

  // =============================================
  // PRICING METHODS
  // =============================================
  addDefaultPricing(isFree: boolean = false): void {
  // ✅ DÜZELTME: Sadece mevcut spot türleri için fiyatlandırma ekle
  const availableSpotTypes = this.getAvailableSpotTypes();
  
  availableSpotTypes.forEach(spotType => {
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
    while (this.pricing.length !== 0) {
      this.pricing.removeAt(0);
    }
    
    const availableSpotTypes = this.getAvailableSpotTypes();
    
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
    switch (spotType) {
      case this.ParkingSpotType.Standard:
        return 0.50;
      case this.ParkingSpotType.Electric:
        return 0.75;
      case this.ParkingSpotType.DisabledCar:
        return 0.25;
      case this.ParkingSpotType.Motorcycle:
        return 0.25;
      case this.ParkingSpotType.Bicycle:
        return 0.08;
      case this.ParkingSpotType.Truck:
        return 1.00;
      default:
        return 0.50;
    }
  }

  validateExistingPricing(): void {
    const availableTypes = this.getAvailableSpotTypes();
    
    for (let i = this.pricing.length - 1; i >= 0; i--) {
      const pricingControl = this.pricing.at(i);
      const spotType = pricingControl.get('spotType')?.value;
      
      if (spotType && !availableTypes.includes(spotType)) {
        this.pricing.removeAt(i);
      }
    }
  }

  // =============================================
  // WORKER METHODS
  // =============================================
  addWorker(): void {
    console.log('➕ Ana Component: Yeni worker ekleniyor...');
    
    const workerGroup = this.fb.group({
      id: [null],
      name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      surname: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      email: ['', [Validators.required, this.emailValidator]],
      phoneNumber: ['', [Validators.required, this.phoneNumberValidator]],
      existingDocumentUrl: [null],
      // ✅ YENİ WORKER İÇİN ZORUNLU
      documentFile: [null, Validators.required],
    });
    
    this.workers.push(workerGroup);
    console.log(`✅ Ana Component: Worker eklendi. Toplam: ${this.workers.length}`);
  }
  removeWorker(index: number): void {
    if (this.workers.length > 0) {
      this.workers.removeAt(index);
    }
  }

// auto-park-form.component.ts

// auto-park-form.component.ts

onFileSelected(event: any, index: number): void {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log(`🔵 onFileSelected çağrıldı (Worker ${index})`);
  
  const file = event.target?.files?.[0];
  
  if (!file) {
    console.log('❌ Dosya seçilmedi');
    return;
  }

  console.log('📁 Seçilen dosya:', {
    name: file.name,
    size: file.size,
    type: file.type
  });

  // Validasyon
  if (file.size > 5 * 1024 * 1024) {
    this.toastrService.error('Dosya boyutu 5MB\'dan büyük olamaz', 'Hata');
    event.target.value = '';
    return;
  }
  
  const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
  if (!allowedTypes.includes(file.type)) {
    this.toastrService.error('Sadece PDF, JPG, JPEG ve PNG dosyaları yüklenebilir', 'Hata');
    event.target.value = '';
    return;
  }
  
  // ✅ Dosyayı kaydet - BU KADAR BASİT!
  this.workers.at(index).patchValue({ 
    documentFile: file 
  });
  
  console.log(`✅ Dosya kaydedildi: ${file.name}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  
  this.toastrService.success(`Dosya seçildi: ${file.name}`, 'Başarılı');
}

  // =============================================
  // PARKING SPOTS METHODS
  // =============================================
  addParkingSpot(): void {
    const spotNumber = this.generateSpotNumber();
    
    const spotGroup = this.fb.group({
      spotNumber: [spotNumber, [Validators.required, this.spotNumberValidator]],
      floor: [1, [Validators.required, Validators.min(1), Validators.max(10)]],
      spotType: [ParkingSpotType.Standard, [Validators.required]],
      isActive: [true]
    });
    
    this.parkingSpots.push(spotGroup);
    this.cdr.detectChanges();
  }

  generateParkingSpots(): void {
    const totalSpots = this.infoForm.get('totalSpots')?.value;
    
    if (!totalSpots || totalSpots <= 0) {
      this.toastrService.error("Lütfen önce toplam alan sayısını giriniz.","Hata");
      return;
    }
    
    if (totalSpots > 1000) {
       this.toastrService.error("Maksimum 1000 park alanı oluşturulabilir.","Hata");
      return;
    }

    if (this.parkingSpots.length > 0) {

      this.confirmService.openDialog({
      title: 'Slot Güncelleme',
      message: `Mevcut ${this.parkingSpots.length} slot silinecek ve ${totalSpots} yeni slot oluşturulacak. Devam etmek istiyor musunuz?`,
      confirmText: 'Evet',
      cancelText: 'Hayır'
    }).subscribe(result => {
      if (result) {
        return;
      } else {
        console.log('İşlem iptal edildi.');
      }
    });  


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
          isActive: [true]
        });
        
        this.parkingSpots.push(spotGroup);
        spotIndex++;
      }
    });
  }

  clearAllParkingSpots(): void {
    if (this.parkingSpots.length === 0) {
      alert('Silinecek slot bulunmuyor.');
      return;
    }
    
    const slotCount = this.parkingSpots.length;
    if (confirm(`${slotCount} adet park slotu silinecek. Emin misiniz?`)) {
      this.parkingSpots.clear();
    }
  }

  removeParkingSpot(index: number): void {
    if (this.parkingSpots.length > 0) {
      this.parkingSpots.removeAt(index);
    }
  }

  generateSpotNumber(): string {
    const currentCount = this.parkingSpots.length + 1;
    const letter = String.fromCharCode(65 + Math.floor((currentCount - 1) / 26));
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
    
    availableTypes.push(this.ParkingSpotType.Standard);
    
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

  validateExistingParkingSpots(): void {
    const availableTypes = this.getAvailableSpotTypes();
    
    this.parkingSpots.controls.forEach((spotControl) => {
      const spotType = spotControl.get('spotType')?.value;
      
      if (spotType && !availableTypes.includes(spotType)) {
        spotControl.get('spotType')?.setValue('');
      }
    });
  }

  private updateSlotCompatibility(): void {
    const features = this.availableSlotFeatures;
    
    for (let i = 0; i < this.parkingSpots.length; i++) {
      const spotGroup = this.parkingSpots.at(i) as FormGroup;
      const currentValues = spotGroup.value;
      
      let needsUpdate = false;
      const updates: any = {};
      
      if (currentValues.spotType === ParkingSpotType.Electric && !features.hasCharging) {
        updates.spotType = ParkingSpotType.Standard;
        needsUpdate = true;
      }
      
      if (currentValues.spotType === ParkingSpotType.DisabledCar && !features.hasDisabled) {
        updates.spotType = ParkingSpotType.Standard;
        needsUpdate = true;
      }
      
      if (currentValues.spotType === ParkingSpotType.Motorcycle && !features.hasMotorcycle) {
        updates.spotType = ParkingSpotType.Standard;
        needsUpdate = true;
      }
      
      if (currentValues.spotType === ParkingSpotType.Bicycle && !features.hasBicycle) {
        updates.spotType = ParkingSpotType.Standard;
        needsUpdate = true;
      }
      
      if (currentValues.spotType === ParkingSpotType.Truck && !features.hasTruck) {
        updates.spotType = ParkingSpotType.Standard;
        needsUpdate = true;
      }
      
      if (needsUpdate) {
        spotGroup.patchValue(updates);
      }
    }
  }

  // =============================================
  // SUBMIT METHODS
  // =============================================
  onSubmit(): void {
    if (this.autoParkForm.valid) {
      this.isLoading = true;
      this.spinner.show();
      
      if (this.isEditMode) {
        // Update işlemi
        const updateData = this.prepareFormData();
        this.completeAutoParkService.updateCompleteAutoPark(this.autoParkId!, updateData).subscribe({
          next: (response) => this.handleSuccess(response, 'Otopark Başarıyla Güncellendi'),
          error: (error) => {
            this.handleError(error);
            this.spinner.hide();
          }
        });
      } else {
        // Create işlemi (mevcut kod)
        const multipartFormData = this.prepareFormData();
        this.completeAutoParkService.createCompleteAutoPark(multipartFormData).subscribe({
          next: (response) => this.handleSuccess(response),
          error: (error) => {
            this.handleError(error);
            this.spinner.hide();
          }
        });
      }
    } else {
      this.toastrService.error('Lütfen tüm gerekli alanları doldurun ve hataları düzeltin.', "Eksik Bilgi!");
      this.markAllAsTouched();
      this.showValidationErrors();
    }
  }

prepareFormData(): any {
  console.log('🚀 prepareFormData başladı');
  console.log('🚀 selectedParkingLotImages:', this.selectedParkingLotImages.length, 'dosya');
  console.log('🚀 existing photos:', this.photos.length, 'fotoğraf');
  
  const existingImages = this.photos
    .filter(p => p.isExisting && p.id)
    .map(img => ({
      Id: img.id,
      FileName: img.name,
      DownloadUrl: img.url,
      Order: img.order || 1,
      IsMain: img.isMain || false
    }));

  console.log('🚀 existing images to keep:', existingImages.length);
  
  const formValue = this.autoParkForm.value;
  const calculatedSpotCounts = this.calculateAvailableSpotsByType();

  const autoPark: AutoPark = {
    info: {
      name: formValue.info.name,
      address: formValue.info.address,
      city: formValue.info.city, 
      district: formValue.info.district,
      parkingFloors: parseInt(formValue.info.parkingFloors),
      latitude: formValue.info.latitude ? formValue.info.latitude : '',
      longitude: formValue.info.longitude ? formValue.info.longitude : '',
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
      hasTruckSlot: formValue.info.hasTruckSlot,
      isFree: formValue.info.isFree
    }
  };

const workersData = formValue.workers.map((worker: any, index: number) => {
    const workerForm = this.workers.at(index) as FormGroup;
    const existingDoc = workerForm.get('existingDocumentUrl')?.value;
    const newFile = workerForm.get('documentFile')?.value;
    
    console.log(`📦 Worker ${index} RAW:`, {
      id: worker.id,
      name: worker.name,
      email: worker.email,
      existingDoc: !!existingDoc,
      newFile: newFile instanceof File ? newFile.name : 'Yok'
    });
    
    return {
      id: worker.id || null,
      name: worker.name,
      surname: worker.surname,
      email: worker.email,
      phoneNumber: worker.phoneNumber,
      // ✅ Mevcut belge varsa (yeni dosya yoksa) gönder
      identityDocument: existingDoc || null
    };
  });

  // ✅ WORKER DOSYALARINI HAZIRLA
  const workerFiles: (File | null)[] = formValue.workers.map((worker: any, index: number) => {
    const workerForm = this.workers.at(index) as FormGroup;
    const newFile = workerForm.get('documentFile')?.value;
    
    const isFile = newFile instanceof File;
    console.log(`📁 Worker ${index} dosya:`, isFile ? newFile.name : 'Yok');
    
    // ✅ SADECE FILE NESNELER Gönder
    return isFile ? newFile : null;
  });

  const completeFormData = {
    autopark: {
      info: autoPark.info
    },
    parkingLotImages: this.selectedParkingLotImages,
    existingImageIds: existingImages,
    pricing: formValue.pricing || [],
    workers: workersData, // ✅ Worker bilgileri
    workerDocuments: workerFiles, // ✅ File nesneleri
    parkingSpots: formValue.parkingSpots || []
  };

  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📤 GÖNDERİLECEK VERİ:');
  console.log('📤 Workers:', workersData.length);
  workersData.forEach((w: any, i: number) => {
    console.log(`   ${i}: "${w.name}" - ID: ${w.id || 'YENİ'} - Mevcut Belge: ${w.identityDocument ? 'VAR' : 'YOK'}`);
  });
  console.log('📤 Worker Dosyaları:', workerFiles.length);
  workerFiles.forEach((f: File | null, i: number) => {
    console.log(`   ${i}: ${f ? f.name : 'YOK'}`);
  });

  
  return completeFormData;
}

 
 // auto-park-form.component.ts - prepareCompleteFormData güncellenmiş hali

// prepareCompleteFormData(): CompleteAutoParkRequest {
//   const formValue = this.autoParkForm.value;
//   const calculatedSpotCounts = this.calculateAvailableSpotsByType();
  
//   // ✅ AutoPark sadece info içeriyor (worker pattern gibi basit)
//   const autoPark: AutoPark = {
//     info: {
//       name: formValue.info.name,
//       address: formValue.info.address,
//       parkingFloors: parseInt(formValue.info.parkingFloors),
//       latitude: formValue.info.latitude ? formValue.info.latitude.toString() : '',
//       longitude: formValue.info.longitude ? formValue.info.longitude.toString() : '',
//       totalSpots: parseInt(formValue.info.totalSpots),
//       availableSpots: calculatedSpotCounts.totalAvailable,
      
//       totalBicycleSpots: parseInt(formValue.info.totalBicycleSpots) || 0,
//       availableBicycleSpots: calculatedSpotCounts.bicycle,
//       totalMotorcycleSpots: parseInt(formValue.info.totalMotorcycleSpots) || 0,
//       availableMotorcycleSpots: calculatedSpotCounts.motorcycle,
//       totalTruckSpots: parseInt(formValue.info.totalTruckSpots) || 0,
//       availableTruckSpots: calculatedSpotCounts.truck,
//       totalCarSpots: parseInt(formValue.info.totalCarSpots) || 0,
//       availableCarSpots: calculatedSpotCounts.standard,
//       totalElectricCarSpots: parseInt(formValue.info.totalElectricCarSpots) || 0,
//       availableElectricCarSpots: calculatedSpotCounts.electric,
//       totalDisabledCarSpots: parseInt(formValue.info.totalDisabledCarSpots) || 0,
//       availableDisabledCarSpots: calculatedSpotCounts.disabled,
      
//       isActive: formValue.info.isActive,
//       hasChargingStation: formValue.info.hasChargingStation,
//       hasCarWash: formValue.info.hasCarWash,
//       hasToilet: formValue.info.hasToilet,
//       hasDisabledSlot: formValue.info.hasDisabledSlot,
//       hasSecurity: formValue.info.hasSecurity,
//       hasMotorcycleSlot: formValue.info.hasMotorcycleSlot,
//       hasBicycleSlot: formValue.info.hasBicycleSlot,
//       hasMosque: formValue.info.hasMosque,
//       hasTruckSlot: formValue.info.hasTruckSlot,
//       isFree: formValue.info.isFree
//     }
//     // ✅ images artık burada yok!
//   };

//   const pricing: Pricing[] = (formValue.pricing || []).map((p: any) => ({
//     spotType: p.spotType,
//     pricePerMinute: parseFloat(p.pricePerMinute) || 0
//   }));

//   const workers: CreateWorkerRequest[] = (formValue.workers || []).map((w: any) => ({
//     name: w.name,
//     surname: w.surname,
//     email: w.email, 
//     phoneNumber: w.phoneNumber,
//     identityDocument: w.documentFile
//   }));

//   const parkingSpots: ParkingSpot[] = (formValue.parkingSpots || []).map((s: any) => ({
//     spotNumber: s.spotNumber,
//     floor: parseInt(s.floor),
//     spotType: s.spotType,
//     isActive: s.isActive !== false
//   }));

 
//   return {
//     autoPark,                                   
//     parkingLotImages: this.selectedParkingLotImages, 
//     pricing,
//     workers,
//     parkingSpots
//   };
// }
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

  // private hasWorkerFiles(): boolean {
  //   return this.workers.controls.some(worker => 
  //     worker.get('documentFile')?.value instanceof File
  //   );
  // }

  private handleSuccess(response: any, message: string = "Otopark Başarıyla Oluşturuldu"): void {
    this.isLoading = false;
    this.spinner.hide();
    this.toastrService.success(message, "Başarılı");
    
    if (response.data) {
    
    }
    
    // Edit modunda form'u reset etme
    if (!this.isEditMode) {
      this.resetForm();
    }
    
    this.router.navigate(['/autopark']);
  }

  private handleError(error: any): void {
    this.isLoading = false;
    
    let errorMessage = "Otopark oluşturulurken hata oluştu!";
    
    if (error.error?.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }
    
    this.toastrService.error(errorMessage, "Hata!");
  }

   resetForm(): void {
    this.autoParkForm.reset();
    this.currentStep = 0;
    this.workers.clear();
    this.parkingSpots.clear();
    this.pricing.clear();
    
    
  }


  private checkRouteParams(): void {
    this.route.params.subscribe(params => {
      this.autoParkId = params['id'] || null;
      this.isEditMode = !!this.autoParkId;
      
      if (this.isEditMode) {
        this.loadAutoParkForEdit(this.autoParkId!);
      }
    });
  }

private loadAutoParkForEdit(id: string): void {
    this.spinner.show();
    
    
    // ✅ DÜZELTME: Complete endpoint kullan
    this.completeAutoParkService.getCompleteAutoPark(id).subscribe({
      next: (response: any) => {
        // Response wrapper'ını kontrol et
        const autoPark = response.data || response;
        this.originalAutoParkData = autoPark;
        this.populateFormWithData(autoPark);
        this.spinner.hide();
      },
      error: (error) => {
        this.toastrService.error('Otopark bilgileri yüklenirken hata oluştu', 'Hata');
        this.spinner.hide();
        this.router.navigate(['/autopark']);
      }
    });
}

private populateFormWithData(completeData: any): void {
    // ✅ DÜZELTME: Correct data structure
    const autoPark = completeData.AutoPark || completeData.autoPark;
    const info = autoPark?.Info || autoPark?.info;
    
    if (!info) {
        console.error('AutoPark info data not found:', completeData);
        return;
    }

    // Info form'unu doldur - field mapping'i düzelt
    this.infoForm.patchValue({
        name: info.Name || info.name || '',
        address: info.Address || info.address || '',
        city: info.City || info.city || '',
        district: info.District || info.district || '',
        parkingFloors: info.ParkingFloors || info.parkingFloors || 1,
        latitude: (info.Latitude || info.latitude || ''),
        longitude: (info.Longitude || info.longitude || ''),
        totalSpots: info.TotalSpots || info.totalSpots || 0,
        
        totalBicycleSpots: info.TotalBicycleSpots || info.totalBicycleSpots || 0,
        availableBicycleSpots: info.AvailableBicycleSpots || info.availableBicycleSpots || 0,
        totalMotorcycleSpots: info.TotalMotorcycleSpots || info.totalMotorcycleSpots || 0,
        availableMotorcycleSpots: info.AvailableMotorcycleSpots || info.availableMotorcycleSpots || 0,
        totalTruckSpots: info.TotalTruckSpots || info.totalTruckSpots || 0,
        availableTruckSpots: info.AvailableTruckSpots || info.availableTruckSpots || 0,
        totalCarSpots: info.TotalCarSpots || info.totalCarSpots || 0,
        availableCarSpots: info.AvailableCarSpots || info.availableCarSpots || 0,
        totalElectricCarSpots: info.TotalElectricCarSpots || info.totalElectricCarSpots || 0,
        availableElectricCarSpots: info.AvailableElectricCarSpots || info.availableElectricCarSpots || 0,
        totalDisabledCarSpots: info.TotalDisabledCarSpots || info.totalDisabledCarSpots || 0,
        availableDisabledCarSpots: info.AvailableDisabledCarSpots || info.availableDisabledCarSpots || 0,
        
        isActive: info.IsActive !== undefined ? info.IsActive : (info.isActive !== undefined ? info.isActive : true),
        hasChargingStation: info.HasChargingStation || info.hasChargingStation || false,
        hasCarWash: info.HasCarWash || info.hasCarWash || false,
        hasToilet: info.HasToilet || info.hasToilet || false,
        hasDisabledSlot: info.HasDisabledSlot || info.hasDisabledSlot || false,
        hasSecurity: info.HasSecurity || info.hasSecurity || false,
        hasMotorcycleSlot: info.HasMotorcycleSlot || info.hasMotorcycleSlot || false,
        hasBicycleSlot: info.HasBicycleSlot || info.hasBicycleSlot || false,
        hasMosque: info.HasMosque || info.hasMosque || false,
        hasTruckSlot: info.HasTruckSlot || info.hasTruckSlot || false,
        isFree: info.IsFree || info.isFree || false
    }, { emitEvent: false });

    // Subcollection'ları doldur 
    this.populatePricingData(completeData.Pricing || completeData.pricing || []);
    this.populateWorkersData(completeData.Workers || completeData.workers || []);
    this.populateParkingSpotsData(completeData.ParkingSpots || completeData.parkingSpots || []);
    this.loadExistingImages(completeData.Images || completeData.images || []);
    

}
  private populatePricingData(pricingData: any[]): void {
    this.pricing.clear();
    pricingData.forEach(price => {
      const pricingGroup = this.fb.group({
        id: [price.id || null],
        spotType: [price.spotType, Validators.required],
        pricePerMinute: [price.pricePerMinute, [Validators.required, Validators.min(0), Validators.max(100)]]
      });
      this.pricing.push(pricingGroup);
    });
  }

// auto-park-form.component.ts

// auto-park-form.component.ts

private populateWorkersData(workersData: any[]): void {
 
  
  this.workers.clear();
  
  workersData.forEach((worker, index) => {

    
    const hasExistingDocument = !!(worker.identityDocument || worker.IdentityDocument);
    
    const workerGroup = this.fb.group({
      id: [worker.id || worker.Id || null],
      name: [worker.name || '', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      surname: [worker.surname || '', [Validators.required, Validators.minLength(2), Validators.maxLength(50)]],
      email: [worker.email || '', [Validators.required, this.emailValidator]],
      phoneNumber: [worker.phoneNumber || '', [Validators.required, this.phoneNumberValidator]],
      // ✅ Mevcut belge bilgisini sakla
      existingDocumentUrl: [worker.identityDocument || worker.IdentityDocument || null],
      // ✅ Edit modda mevcut belge varsa required DEĞİL
      documentFile: [null], // Validators YOK - dinamik olarak eklenecek
    });
    
    // ✅ Eğer mevcut belge YOKSA, documentFile required yap
    if (!hasExistingDocument) {
      workerGroup.get('documentFile')?.setValidators([Validators.required]);
      workerGroup.get('documentFile')?.updateValueAndValidity();
      
    } else {
      
    }
    
    this.workers.push(workerGroup);
  });
  
  
}

  private populateParkingSpotsData(spotsData: any[]): void {
    this.parkingSpots.clear();
    spotsData.forEach(spot => {
      const spotGroup = this.fb.group({
        id: [spot.id || null],
        spotNumber: [spot.spotNumber || '', [Validators.required, this.spotNumberValidator]],
        floor: [spot.floor || 1, [Validators.required, Validators.min(1), Validators.max(10)]],
        spotType: [spot.spotType, [Validators.required]],
        isActive: [spot.isActive !== undefined ? spot.isActive : true]
      });
      this.parkingSpots.push(spotGroup);
    });
  }

private loadExistingImages(images: any[]): void {
 
  
  this.photos = images.map((img, index) => ({
    id: img.Id || img.id,
    url: img.DownloadUrl || img.downloadUrl || img.url, // Backend'den gelen DownloadUrl
    name: img.FileName || img.fileName || img.name || `Fotoğraf ${index + 1}`,
    isMain: img.IsMain || img.isMain || index === 0,
    order: img.Order || img.order || (index + 1),
    file: null,
    isExisting: true
  }));
  
 
  this.selectedParkingLotImages = []; // Yeni dosyalar için boş başla
}

public deleteCompleteAutoPark(itemId: number, itemName: string){

  if (!this.autoParkId) {
    
    this.toastrService.error('Otopark ID bulunamadı.', 'Hata');
    return;
  }
  
// Detaylı kullanım - Tehlikeli silme işlemi

  const dialogRef = this.dialog.open(DeleteConfirmDialogComponent, {
    data: {
      title: 'Kritik Silme İşlemi',
      message: `${itemName} ve tüm ilişkili rezervasyonları silmek üzeresiniz.`,
      itemName: itemName,
      warningMessage: 'Bu işlem geri alınamaz ve tüm ilişkili veriler silinecektir!',
      confirmText: 'Evet, Sil',
      cancelText: 'Vazgeç',
      isDangerous: true
    },
    width: '520px',
    disableClose: true // Dışarı tıklayınca kapanmasın
  });

  dialogRef.afterClosed().subscribe(result => {
    if (result) {
      this.completeAutoParkService.deleteCompleteAutoPark(this.autoParkId ?? "").subscribe({
        next: (response) => {
          this.toastrService.success('Otopark başarıyla silindi.', 'Başarılı');
          setTimeout(() => {
              
              this.router.navigate(["/autopark"]);
            }, 1000);
    }})
    }
  });


}
}