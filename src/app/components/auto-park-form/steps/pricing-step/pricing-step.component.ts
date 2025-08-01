// steps/pricing-step/pricing-step.component.ts
import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-pricing-step',
  templateUrl: './pricing-step.component.html',
  styleUrls: ['./pricing-step.component.css'],
  standalone: false
})
export class PricingStepComponent implements OnInit, OnDestroy {
  @Input() formArray!: FormArray;
  @Input() isFreeParkingSelected!: boolean;
  @Input() getAvailableSpotTypes!: () => any[];
  @Input() getSpotTypeLabel!: (spotType: any) => string;
  @Input() getSuggestedPriceForSpotType!: (spotType: any) => number;
  @Input() isArrayFieldInvalid!: (arrayName: string, index: number, fieldName: string) => boolean;
  @Input() getArrayFieldError!: (arrayName: string, index: number, fieldName: string) => string;
  @Input() checkPricingOverlap!: () => boolean;

  @Output() addPricing = new EventEmitter<void>();
  @Output() removePricing = new EventEmitter<number>();
  @Output() suggestPricing = new EventEmitter<void>();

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
        this.validatePricingRules();
      });
      this.subscriptions.push(sub);
    }
  }

  private validatePricingRules(): void {
    // Pricing kuralları validation'ı
    const spotTypes = this.formArray.controls.map(control => 
      control.get('spotType')?.value
    ).filter(value => value);
    
    const uniqueSpotTypes = [...new Set(spotTypes)];
    
    if (spotTypes.length !== uniqueSpotTypes.length) {
      console.warn('Duplicate spot types detected in pricing');
    }
  }

  onAddPricing(): void {
    this.addPricing.emit();
  }

  onRemovePricing(index: number): void {
    if (this.formArray.length > 0) {
      this.removePricing.emit(index);
    }
  }

  onSuggestPricing(): void {
    if (this.getAvailableSpotTypes().length > 0) {
      this.suggestPricing.emit();
    }
  }

  calculateHourlyPrice(pricePerMinute: number): string {
    if (!pricePerMinute || pricePerMinute <= 0) {
      return '0.00';
    }
    return (pricePerMinute * 60).toFixed(2);
  }

  calculateDailyPrice(pricePerMinute: number): string {
    if (!pricePerMinute || pricePerMinute <= 0) {
      return '0.00';
    }
    return (pricePerMinute * 60 * 24).toFixed(2);
  }

  // Type-safe FormGroup getter
  getPricingFormGroup(index: number): FormGroup {
    return this.formArray.at(index) as FormGroup;
  }

  // Helper metodlar - features-distribution'dan esinlenerek
  isPricingConfiguredForType(spotType: any): boolean {
    return this.formArray.controls.some(control => 
      control.get('spotType')?.value === spotType
    );
  }

  isSpotTypeAlreadyUsed(spotType: any, currentIndex: number): boolean {
    return this.formArray.controls.some((control, index) => 
      index !== currentIndex && control.get('spotType')?.value === spotType
    );
  }

  getSpotTypeSelected(index: number): boolean {
    return this.isSpotTypeSelected(index);
  }

  // Validation helper
  isSpotTypeSelected(index: number): boolean {
    const control = this.formArray.at(index);
    return !!(control?.get('spotType')?.value);
  }

  isPriceValid(index: number): boolean {
    const control = this.formArray.at(index);
    const price = control?.get('pricePerMinute')?.value;
    return !!(price && price > 0);
  }

  // Pricing completion check
  isPricingComplete(): boolean {
    const availableTypes = this.getAvailableSpotTypes();
    const configuredTypes = this.formArray.controls
      .map(control => control.get('spotType')?.value)
      .filter(value => value);
    
    return availableTypes.every(type => configuredTypes.includes(type));
  }

  getMissingPricingTypes(): any[] {
    const availableTypes = this.getAvailableSpotTypes();
    const configuredTypes = this.formArray.controls
      .map(control => control.get('spotType')?.value)
      .filter(value => value);
    
    return availableTypes.filter(type => !configuredTypes.includes(type));
  }

  getTotalPricingRules(): number {
    return this.formArray.length;
  }

  getValidPricingRules(): number {
    return this.formArray.controls.filter(control => control.valid).length;
  }

  // Fiyat hesaplama yardımcıları
  getAveragePrice(): number {
    const validPrices = this.formArray.controls
      .map(control => control.get('pricePerMinute')?.value)
      .filter(price => price && price > 0);
    
    if (validPrices.length === 0) return 0;
    
    const sum = validPrices.reduce((acc, price) => acc + price, 0);
    return sum / validPrices.length;
  }

  getMinPrice(): number {
    const validPrices = this.formArray.controls
      .map(control => control.get('pricePerMinute')?.value)
      .filter(price => price && price > 0);
    
    return validPrices.length > 0 ? Math.min(...validPrices) : 0;
  }

  getMaxPrice(): number {
    const validPrices = this.formArray.controls
      .map(control => control.get('pricePerMinute')?.value)
      .filter(price => price && price > 0);
    
    return validPrices.length > 0 ? Math.max(...validPrices) : 0;
  }

  // Clear all pricing
  clearAllPricing(): void {
    while (this.formArray.length > 0) {
      this.onRemovePricing(0);
    }
  }

  // Otomatik fiyat önerisi - features-distribution'daki suggestSpotDistribution'dan esinlenerek
  suggestAllPricing(): void {
    const availableTypes = this.getAvailableSpotTypes();
    
    if (availableTypes.length === 0) {
      alert('Lütfen önce otopark özelliklerini seçiniz.');
      return;
    }

    // Mevcut fiyatlandırmaları temizle
    this.clearAllPricing();

    // Her mevcut alan tipi için önerilen fiyatı ekle
    availableTypes.forEach(() => {
      this.onAddPricing();
    });

    // Form kontrollerini güncelle
    setTimeout(() => {
      availableTypes.forEach((spotType, index) => {
        const control = this.formArray.at(index);
        if (control) {
          const suggestedPrice = this.getSuggestedPriceForSpotType(spotType);
          control.patchValue({
            spotType: spotType,
            pricePerMinute: suggestedPrice
          });
        }
      });
    }, 100);
  }
}