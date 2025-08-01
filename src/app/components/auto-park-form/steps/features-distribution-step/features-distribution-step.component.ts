// steps/features-distribution-step/features-distribution-step.component.ts
import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-features-distribution-step',
  templateUrl: './features-distribution-step.component.html',
  styleUrls: ['./features-distribution-step.component.css'],
  standalone: false
})
export class FeaturesDistributionStepComponent implements OnInit, OnDestroy {
  @Input() formGroup!: FormGroup;
  @Input() isFieldInvalid!: (fieldName: string, groupName?: string) => boolean;
  @Input() getFieldError!: (fieldName: string, groupName?: string) => string;
  @Input() getSpotDistributionStatus!: () => { isValid: boolean, difference: number, message: string };
  @Input() validateFeatureSlotRequirements!: () => { isValid: boolean, missingFeatures: string[] };
  
  @Output() featureChanged = new EventEmitter<void>();

  private subscriptions: Subscription[] = [];

  ngOnInit(): void {
    // Form değişikliklerini dinle
    this.setupFormListeners();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  private setupFormListeners(): void {
    // Özellik değişikliklerini dinle
    const featureFields = [
      'hasChargingStation', 'hasDisabledSlot', 'hasMotorcycleSlot', 
      'hasBicycleSlot', 'hasTruckSlot', 'isFree'
    ];

    featureFields.forEach(field => {
      const control = this.formGroup.get(field);
      if (control) {
        const sub = control.valueChanges.subscribe(() => {
          this.onFeatureChange();
        });
        this.subscriptions.push(sub);
      }
    });

    // Alan sayısı değişikliklerini dinle
    const spotFields = [
      'totalCarSpots', 'totalTruckSpots', 'totalElectricCarSpots',
      'totalDisabledCarSpots', 'totalMotorcycleSpots', 'totalBicycleSpots'
    ];

    spotFields.forEach(field => {
      const control = this.formGroup.get(field);
      if (control) {
        const sub = control.valueChanges.subscribe(() => {
          this.updateAvailableSpots();
        });
        this.subscriptions.push(sub);
      }
    });
  }

  onFeatureChange(): void {
    this.updateRelatedSpotFields();
    this.featureChanged.emit();
  }

  private updateRelatedSpotFields(): void {
    // Eğer özellik deaktif edilirse, ilgili alan sayısını sıfırla
    if (!this.formGroup.get('hasChargingStation')?.value) {
      this.formGroup.get('totalElectricCarSpots')?.setValue(0);
    }
    if (!this.formGroup.get('hasDisabledSlot')?.value) {
      this.formGroup.get('totalDisabledCarSpots')?.setValue(0);
    }
    if (!this.formGroup.get('hasMotorcycleSlot')?.value) {
      this.formGroup.get('totalMotorcycleSpots')?.setValue(0);
    }
    if (!this.formGroup.get('hasBicycleSlot')?.value) {
      this.formGroup.get('totalBicycleSpots')?.setValue(0);
    }
    if (!this.formGroup.get('hasTruckSlot')?.value) {
      this.formGroup.get('totalTruckSpots')?.setValue(0);
    }
  }

  private updateAvailableSpots(): void {
    // Her alan türü için available spots'u güncelle
    const spotTypes = [
      { total: 'totalCarSpots', available: 'availableCarSpots' },
      { total: 'totalTruckSpots', available: 'availableTruckSpots' },
      { total: 'totalElectricCarSpots', available: 'availableElectricCarSpots' },
      { total: 'totalDisabledCarSpots', available: 'availableDisabledCarSpots' },
      { total: 'totalMotorcycleSpots', available: 'availableMotorcycleSpots' },
      { total: 'totalBicycleSpots', available: 'availableBicycleSpots' }
    ];

    spotTypes.forEach(({ total, available }) => {
      const totalValue = this.formGroup.get(total)?.value || 0;
      this.formGroup.get(available)?.setValue(totalValue);
    });
  }

  getTotalDistributedSpots(): number {
    return (
      (this.formGroup.get('totalCarSpots')?.value || 0) +
      (this.formGroup.get('totalTruckSpots')?.value || 0) +
      (this.formGroup.get('totalElectricCarSpots')?.value || 0) +
      (this.formGroup.get('totalDisabledCarSpots')?.value || 0) +
      (this.formGroup.get('totalMotorcycleSpots')?.value || 0) +
      (this.formGroup.get('totalBicycleSpots')?.value || 0)
    );
  }

  // Özellik kontrol metodları
  isChargingStationEnabled(): boolean {
    return this.formGroup.get('hasChargingStation')?.value || false;
  }

  isDisabledSlotEnabled(): boolean {
    return this.formGroup.get('hasDisabledSlot')?.value || false;
  }

  isMotorcycleSlotEnabled(): boolean {
    return this.formGroup.get('hasMotorcycleSlot')?.value || false;
  }

  isBicycleSlotEnabled(): boolean {
    return this.formGroup.get('hasBicycleSlot')?.value || false;
  }

  isTruckSlotEnabled(): boolean {
    return this.formGroup.get('hasTruckSlot')?.value || false;
  }

  // Minimum alan sayısı önerisi
  getSuggestedMinimumSpots(featureType: string): number {
    const totalSpots = this.formGroup.get('totalSpots')?.value || 0;
    
    switch (featureType) {
      case 'electric':
        return Math.max(1, Math.ceil(totalSpots * 0.1)); // %10
      case 'disabled':
        return Math.max(1, Math.ceil(totalSpots * 0.05)); // %5
      case 'motorcycle':
        return Math.max(1, Math.ceil(totalSpots * 0.15)); // %15
      case 'bicycle':
        return Math.max(1, Math.ceil(totalSpots * 0.2)); // %20
      case 'truck':
        return Math.max(1, Math.ceil(totalSpots * 0.1)); // %10
      default:
        return 1;
    }
  }

  // Alan dağılımı önerisi
  suggestSpotDistribution(): void {
    const totalSpots = this.formGroup.get('totalSpots')?.value || 0;
    
    if (totalSpots <= 0) {
      alert('Lütfen önce toplam alan sayısını giriniz.');
      return;
    }

    let remainingSpots = totalSpots;
    const updates: any = {};

    // Özel alanlar için öneri
    if (this.isChargingStationEnabled()) {
      const suggested = this.getSuggestedMinimumSpots('electric');
      updates.totalElectricCarSpots = suggested;
      remainingSpots -= suggested;
    }

    if (this.isDisabledSlotEnabled()) {
      const suggested = this.getSuggestedMinimumSpots('disabled');
      updates.totalDisabledCarSpots = suggested;
      remainingSpots -= suggested;
    }

    if (this.isMotorcycleSlotEnabled()) {
      const suggested = this.getSuggestedMinimumSpots('motorcycle');
      updates.totalMotorcycleSpots = suggested;
      remainingSpots -= suggested;
    }

    if (this.isBicycleSlotEnabled()) {
      const suggested = this.getSuggestedMinimumSpots('bicycle');
      updates.totalBicycleSpots = suggested;
      remainingSpots -= suggested;
    }

    if (this.isTruckSlotEnabled()) {
      const suggested = this.getSuggestedMinimumSpots('truck');
      updates.totalTruckSpots = suggested;
      remainingSpots -= suggested;
    }

    // Kalan alanları standart araç alanı olarak ata
    updates.totalCarSpots = Math.max(0, remainingSpots);

    // Form'u güncelle
    this.formGroup.patchValue(updates);
  }
}