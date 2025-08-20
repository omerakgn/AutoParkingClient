// steps/parking-spots-step/parking-spots-step.component.ts - BOOTSTRAP MODAL İLE GÜNCELLENMİŞ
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
  @Input() infoForm!: FormGroup; // Ana form bilgilerine erişim için

  @Output() addParkingSpot = new EventEmitter<void>();
  @Output() removeParkingSpot = new EventEmitter<number>();
  @Output() generateParkingSpots = new EventEmitter<void>();
  @Output() clearAllParkingSpots = new EventEmitter<void>();
  @Output() goToFeaturesStep = new EventEmitter<void>();

  // Modal için state - sadece boolean ve index
  isEditModalOpen = false;
  editingSpotIndex: number | null = null;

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

  // ============================================
  // BOOTSTRAP MODAL METHODS - SADELEŞTIRILMIŞ
  // ============================================
  
  openEditModal(index: number): void {
    this.editingSpotIndex = index;
    this.isEditModalOpen = true;
  }

  closeEditModal(): void {
    this.isEditModalOpen = false;
    this.editingSpotIndex = null;
  }

  // Modal kapatırken onay iste (eğer değişiklik varsa)
  closeEditModalWithConfirmation(): void {
    if (this.hasUnsavedChanges()) {
      const confirmed = confirm(
        'Kaydedilmemiş değişiklikler var. Modal\'ı kapatmak istediğinizden emin misiniz?'
      );
      
      if (confirmed) {
        this.closeEditModal();
      }
    } else {
      this.closeEditModal();
    }
  }

  saveSpotChanges(): void {
    if (this.editingSpotIndex !== null) {
      const spotForm = this.getParkingSpotFormGroup(this.editingSpotIndex);
      
      if (spotForm.valid) {
        // Başarı mesajı göster (opsiyonel)
        console.log('Park alanı başarıyla güncellendi!');
        this.closeEditModal();
      } else {
        // Form geçersizse, hata mesajları gösterilecek
        this.markFormGroupTouched(spotForm);
        
        // İlk hatalı alana scroll yap
        setTimeout(() => {
          const firstErrorElement = document.querySelector('.is-invalid') as HTMLElement;
          if (firstErrorElement) {
            firstErrorElement.scrollIntoView({ 
              behavior: 'smooth', 
              block: 'center' 
            });
            firstErrorElement.focus();
          }
        }, 100);
      }
    }
  }

  // ============================================
  // FORM UTILITY METHODS
  // ============================================

  // Form grup dokunulmuş olarak işaretle (validation için)
  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      if (control) {
        control.markAsTouched();
        if (control instanceof FormGroup) {
          this.markFormGroupTouched(control);
        }
      }
    });
  }

  // Değişiklik var mı kontrol et (kullanıcı uyarısı için)
  hasUnsavedChanges(): boolean {
    if (this.editingSpotIndex === null) {
      return false;
    }
    
    const spotForm = this.getParkingSpotFormGroup(this.editingSpotIndex);
    return spotForm.dirty;
  }

  // ============================================
  // SPOT TYPE LIMITS METHODS - YENİ EKLENEN
  // ============================================

  getTotalSpotsLimit(): number {
    return this.infoForm?.get('totalSpots')?.value || 0;
  }

  getStandardSpotsLimit(): number {
    return this.infoForm?.get('totalCarSpots')?.value || 0;
  }

  getElectricSpotsLimit(): number {
    return this.infoForm?.get('totalElectricCarSpots')?.value || 0;
  }

  getDisabledSpotsLimit(): number {
    return this.infoForm?.get('totalDisabledCarSpots')?.value || 0;
  }

  getMotorcycleSpotsLimit(): number {
    return this.infoForm?.get('totalMotorcycleSpots')?.value || 0;
  }

  getBicycleSpotsLimit(): number {
    return this.infoForm?.get('totalBicycleSpots')?.value || 0;
  }

  getTruckSpotsLimit(): number {
    return this.infoForm?.get('totalTruckSpots')?.value || 0;
  }

  getLimitForSpotType(spotType: any): number {
    switch (spotType) {
      case this.ParkingSpotType.Standard:
        return this.getStandardSpotsLimit();
      case this.ParkingSpotType.Electric:
        return this.getElectricSpotsLimit();
      case this.ParkingSpotType.DisabledCar:
        return this.getDisabledSpotsLimit();
      case this.ParkingSpotType.Motorcycle:
        return this.getMotorcycleSpotsLimit();
      case this.ParkingSpotType.Bicycle:
        return this.getBicycleSpotsLimit();
      case this.ParkingSpotType.Truck:
        return this.getTruckSpotsLimit();
      default:
        return 0;
    }
  }

  getUsedSpotsForType(spotType: any): number {
    return this.formArray.controls.filter(control => 
      control.get('spotType')?.value === spotType
    ).length;
  }

  canSelectSpotType(spotType: any, excludeIndex?: number): boolean {
    const currentUsed = this.formArray.controls.filter((control, index) => 
      control.get('spotType')?.value === spotType && index !== excludeIndex
    ).length;
    
    const limit = this.getLimitForSpotType(spotType);
    return currentUsed < limit;
  }

  canAddMoreSpots(): boolean {
    return this.formArray.length < this.getTotalSpotsLimit();
  }

  getCurrentSpotType(): any {
    if (this.editingSpotIndex !== null) {
      return this.getParkingSpotFormGroup(this.editingSpotIndex).get('spotType')?.value;
    }
    return null;
  }

  // ============================================
  // DISTRIBUTION STATUS METHODS - YENİ EKLENEN
  // ============================================

  getDistributionStatus(): { isValid: boolean, message: string } {
    const totalSpots = this.getTotalSpotsLimit();
    const currentSpots = this.formArray.length;
    
    if (currentSpots === 0) {
      return { isValid: true, message: 'Henüz alan eklenmemiş' };
    }
    
    if (currentSpots < totalSpots) {
      const remaining = totalSpots - currentSpots;
      return { 
        isValid: false, 
        message: `${remaining} alan daha eklenebilir (${currentSpots}/${totalSpots})` 
      };
    } else if (currentSpots === totalSpots) {
      return { 
        isValid: true, 
        message: `Tüm alanlar oluşturuldu (${currentSpots}/${totalSpots})` 
      };
    } else {
      const excess = currentSpots - totalSpots;
      return { 
        isValid: false, 
        message: `${excess} fazla alan var! Limit: ${totalSpots}` 
      };
    }
  }

  // ============================================
  // CARD STYLING METHODS - YENİ EKLENEN
  // ============================================

  getSpotCardClass(index: number): string {
    const classes = ['spot-card'];
    const spot = this.formArray.at(index);
    
    if (!this.isParkingSpotValid(index)) {
      classes.push('invalid');
    }
    
    if (this.hasSpotTypeWarning(spot.get('spotType')?.value)) {
      classes.push('warning');
    }
    
    if (spot.get('isActive')?.value === false) {
      classes.push('inactive');
    }
    
    return classes.join(' ');
  }

  // ============================================
  // EVENT HANDLERS - MEVCUT METODLAR
  // ============================================

  onAddParkingSpot(): void {
    if (this.canAddMoreSpots()) {
      this.addParkingSpot.emit();
    }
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

  onSpotTypeChange(index: number, event: any): void {
    const newSpotType = event.target.value;
    const spotForm = this.getParkingSpotFormGroup(index);
    
    // Eğer seçilen tip için limit aşılmışsa, değişikliği engelle
    if (newSpotType && !this.canSelectSpotType(newSpotType, index)) {
      // Eski değere geri dön
      const oldValue = spotForm.get('spotType')?.value;
      setTimeout(() => {
        spotForm.get('spotType')?.setValue(oldValue);
      }, 0);
      
      // Kullanıcıya uyarı göster
      alert(
        `${this.getSpotTypeLabel(newSpotType)} için limit aşıldı. ` +
        `Maksimum ${this.getLimitForSpotType(newSpotType)} alan oluşturabilirsiniz.`
      );
      
      return;
    }
    
    // Özellik uyumluluk kontrolü
    if (newSpotType && this.hasSpotTypeWarning(newSpotType)) {
      alert(
        `Seçtiğiniz alan tipi için gerekli otopark özelliği bulunmuyor. ` +
        `Önce otopark özelliklerini güncelleyiniz.`
      );
    }
    
    // Form'u değişiklik olarak işaretle
    spotForm.markAsDirty();
  }

  // ============================================
  // HELPER METHODS - MEVCUT METODLAR
  // ============================================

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