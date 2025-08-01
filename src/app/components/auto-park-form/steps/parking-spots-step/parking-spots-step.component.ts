// steps/parking-spots-step/parking-spots-step.component.ts
import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { Subscription } from 'rxjs';
import { ParkingSpotType } from '../../../../enums/parkingspottype';

@Component({
  selector: 'app-parking-spots-step',
  templateUrl: './parking-spots-step.component.html',
  styleUrls: ['./parking-spots-step.component.css'],
  standalone: false
})
export class ParkingSpotsStepComponent implements OnInit, OnDestroy {
  @Input() formArray!: FormArray;
  @Input() availableSlotFeatures!: any;
  @Input() getAvailableSpotTypes!: () => any[];
  @Input() getSpotTypeLabel!: (spotType: any) => string;
  @Input() getSlotStatistics!: () => any;
  @Input() validateParkingSpotsFeatureCompatibility!: () => { isValid: boolean, missingSpotTypes: string[] };
  @Input() isArrayFieldInvalid!: (arrayName: string, index: number, fieldName: string) => boolean;
  @Input() getArrayFieldError!: (arrayName: string, index: number, fieldName: string) => string;
  @Input() ParkingSpotType!: typeof ParkingSpotType;

  @Output() addParkingSpot = new EventEmitter<void>();
  @Output() removeParkingSpot = new EventEmitter<number>();
  @Output() generateParkingSpots = new EventEmitter<void>();
  @Output() clearAllParkingSpots = new EventEmitter<void>();
  @Output() goToFeaturesStep = new EventEmitter<void>();

  private subscriptions: Subscription[] = [];

  ngOnInit(): void {
    this.setupFormListeners();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  private setupFormListeners(): void {
    // FormArray değişikliklerini dinle
    if (this.formArray) {
      const sub = this.formArray.valueChanges.subscribe(() => {
        this.validateParkingSpots();
      });
      this.subscriptions.push(sub);
    }
  }

  private validateParkingSpots(): void {
    // Parking spots validation'ı
    const spotNumbers = this.formArray.controls.map(control => 
      control.get('spotNumber')?.value
    ).filter(value => value);
    
    const uniqueSpotNumbers = [...new Set(spotNumbers)];
    
    if (spotNumbers.length !== uniqueSpotNumbers.length) {
      console.warn('Duplicate spot numbers detected');
    }
  }

  onAddParkingSpot(): void {
    this.addParkingSpot.emit();
  }

  onRemoveParkingSpot(index: number): void {
    if (this.formArray.length > 0) {
      this.removeParkingSpot.emit(index);
    }
  }

  onGenerateParkingSpots(): void {
    this.generateParkingSpots.emit();
  }

  onClearAllParkingSpots(): void {
    this.clearAllParkingSpots.emit();
  }

  onGoToFeaturesStep(): void {
    this.goToFeaturesStep.emit();
  }

  // Type-safe FormGroup getter
  getParkingSpotFormGroup(index: number): FormGroup {
    return this.formArray.at(index) as FormGroup;
  }

  // Helper metodlar
  getTotalParkingSpots(): number {
    return this.formArray.length;
  }

  getValidParkingSpots(): number {
    return this.formArray.controls.filter(control => control.valid).length;
  }

  isParkingSpotValid(index: number): boolean {
    const control = this.formArray.at(index);
    return control ? control.valid : false;
  }

  isParkingSpotsComplete(): boolean {
    return this.getValidParkingSpots() === this.getTotalParkingSpots() && 
           this.getTotalParkingSpots() > 0;
  }

  // Spot number duplicate check
  isSpotNumberDuplicate(spotNumber: string, currentIndex: number): boolean {
    return this.formArray.controls.some((control, index) => 
      index !== currentIndex && 
      control.get('spotNumber')?.value === spotNumber
    );
  }

  // Clear all parking spots
  clearAllSpots(): void {
    this.clearAllParkingSpots.emit();
  }

  // Warning methods
  hasSpotTypeWarning(spotType: any): boolean {
    if (spotType === this.ParkingSpotType.Electric && !this.availableSlotFeatures.hasCharging) {
      return true;
    }
    if (spotType === this.ParkingSpotType.DisabledCar && !this.availableSlotFeatures.hasDisabled) {
      return true;
    }
    if (spotType === this.ParkingSpotType.Motorcycle && !this.availableSlotFeatures.hasMotorcycle) {
      return true;
    }
    if (spotType === this.ParkingSpotType.Bicycle && !this.availableSlotFeatures.hasBicycle) {
      return true;
    }
    if (spotType === this.ParkingSpotType.Truck && !this.availableSlotFeatures.hasTruck) {
      return true;
    }
    return false;
  }

  getSpotTypeWarningMessage(spotType: any): string {
    if (spotType === this.ParkingSpotType.Electric) {
      return 'Bu slotta elektrikli araç tipi seçili ancak otoparkınızda şarj istasyonu özelliği bulunmuyor.';
    }
    if (spotType === this.ParkingSpotType.DisabledCar) {
      return 'Bu slotta engelli araç tipi seçili ancak otoparkınızda engelli alanı özelliği bulunmuyor.';
    }
    if (spotType === this.ParkingSpotType.Motorcycle) {
      return 'Bu slotta motosiklet tipi seçili ancak otoparkınızda motosiklet alanı özelliği bulunmuyor.';
    }
    if (spotType === this.ParkingSpotType.Bicycle) {
      return 'Bu slotta bisiklet tipi seçili ancak otoparkınızda bisiklet parkı özelliği bulunmuyor.';
    }
    if (spotType === this.ParkingSpotType.Truck) {
      return 'Bu slotta kamyon tipi seçili ancak otoparkınızda kamyon alanı özelliği bulunmuyor.';
    }
    return '';
  }

  getBadgeClass(spotType: any): string {
    switch (spotType) {
      case this.ParkingSpotType.Standard:
        return 'badge-standard';
      case this.ParkingSpotType.Electric:
        return 'badge-electric';
      case this.ParkingSpotType.DisabledCar:
        return 'badge-disabled';
      case this.ParkingSpotType.Motorcycle:
        return 'badge-motorcycle';
      case this.ParkingSpotType.Bicycle:
        return 'badge-bicycle';
      case this.ParkingSpotType.Truck:
        return 'badge-truck';
      default:
        return 'badge-standard';
    }
  }

  getFeatureInfo(spotType: any): string {
    switch (spotType) {
      case this.ParkingSpotType.Electric:
        return '- Şarj istasyonu özelliği gerekli';
      case this.ParkingSpotType.DisabledCar:
        return '- Engelli alanı özelliği gerekli';
      case this.ParkingSpotType.Motorcycle:
        return '- Motosiklet alanı özelliği gerekli';
      case this.ParkingSpotType.Bicycle:
        return '- Bisiklet parkı özelliği gerekli';
      case this.ParkingSpotType.Truck:
        return '- Kamyon alanı özelliği gerekli';
      default:
        return '';
    }
  }
}