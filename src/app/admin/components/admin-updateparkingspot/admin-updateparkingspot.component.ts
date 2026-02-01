// admin-updateparkingspot.component.ts
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { ParkingSpot } from '../../../models/parkingSpot';
import { ParkingSpotType } from '../../../enums/parkingspottype';
import { ParkingSpotService } from '../../../services/parking-spot.service';
import { ParkingSpotDetailResponse } from '../../../models/responses/parkingspot-detail-response.model';
import { SpinnerService, SpinnerType } from '../../../services/spinner.service';
import { RentalTime } from '../../../models/rentalTime';

@Component({
  selector: 'app-admin-updateparkingspot',
  templateUrl: './admin-updateparkingspot.component.html',
  standalone: false,
  styleUrls: ['./admin-updateparkingspot.component.css']
})
export class AdminUpdateparkingspotComponent implements OnInit {

  // Route parameters
  autoParkId: string = '';
  spotId: string = '';
  
  // Spot data
  currentSpot: ParkingSpotDetailResponse | null = null;
  
  // State management
  isLoading: boolean = false;
  isSaving: boolean = false;
  error: string = '';
  successMessage: string = '';
  
  // Admin info
  adminId: string = '';
  token: string = '';
  
  // Form fields
  vehicleId: string = '';
  plannedExitTime: string = '';
  
  // Enum reference
  ParkingSpotType = ParkingSpotType;
  
  currentDateTime: string = '';

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private parkingSpotService: ParkingSpotService,
    private spinnerService: SpinnerService
  ) { }

  ngOnInit(): void {
    this.currentDateTime = this.formatDateTimeForInput(new Date());
    this.getRouteParams();
  }

  private getRouteParams(): void {
    this.route.queryParams.subscribe(params => {
      this.autoParkId = params['autoParkId'];
      this.spotId = params['spotId'];
      
      if (this.autoParkId && this.spotId) {
        this.loadSpotDetails();
      } else {
        this.error = 'Spot bilgileri eksik.';
      }
    });
  }

  private loadSpotDetails(): void {
    this.isLoading = true;
    this.error = '';

    this.parkingSpotService.getParkingSpotDetails(this.autoParkId, this.spotId).subscribe({
      next: (spot: ParkingSpot) => {
        
        this.currentSpot = spot;
        this.initializeForm();
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Spot detayları yüklenirken hata:', error);
        this.error = 'Spot detayları yüklenemedi.';
        this.isLoading = false;
      }
    });
  }

  private initializeForm(): void {
    if (this.currentSpot) {
      this.vehicleId = this.currentSpot.vehicleId || '';
      
      const defaultExitTime = new Date();
      defaultExitTime.setHours(defaultExitTime.getHours() + 2);
      this.plannedExitTime = this.formatDateTimeForInput(defaultExitTime);
    }
  }

  // ============================================
  // SPOT UPDATE METHODS
  // ============================================

  occupySpot(): void {
    if (!this.vehicleId.trim()) {
      this.error = 'Araç Plaka giriniz.';
      return;
    }

    if (!this.plannedExitTime) {
      this.error = 'Planlanan çıkış zamanını seçiniz.';
      return;
    }

    const selectedDate = new Date(this.plannedExitTime);
    const now = new Date();
    
    if (selectedDate <= now) {
      this.error = 'Çıkış zamanı şu andan ileride olmalıdır.';
      return;
    }

    // RentalTime objesi oluştur
    const rental: RentalTime = {
      startTime: now,
      endTime: selectedDate,
      createdAt: now,
      spotType: this.currentSpot!.spotType,
      occupiedBy: this.adminId || 'Admin',
      vehicleId: this.vehicleId.trim()
    };

    this.createRental(rental);
  }

  private createRental(rental: RentalTime): void {
    this.isSaving = true;
    this.error = '';
    this.successMessage = '';

    

    this.parkingSpotService.createRentalByWorker(
      this.autoParkId, 
      this.spotId, 
      rental
    ).subscribe({
      next: (response) => {
        this.spinnerService.showSpinner(SpinnerType.SquareJellyBox, 2000);
        
        this.successMessage = 'Kiralama başarıyla oluşturuldu.';
        this.isSaving = false;
        
        setTimeout(() => {
          this.router.navigate(['/admin/adminparkingspotslist']);
          this.loadSpotDetails();
        }, 1000);
      },
      error: (error) => {
        console.error('Kiralama oluşturulurken hata:', error);
        this.error = error.error?.error || error.error?.message || 'Kiralama oluşturulamadı.';
        this.isSaving = false;
      }
    });
  }

  freeSpot(): void {
    if (!this.currentSpot?.isOccupied) {
      this.error = 'Spot zaten boş.';
      return;
    }

    this.isSaving = true;
    this.error = '';
    this.successMessage = '';

    this.parkingSpotService.deleteCurrentRental(this.autoParkId, this.spotId).subscribe({
      next: (response) => {
        this.spinnerService.showSpinner(SpinnerType.SquareJellyBox, 2000);
       
        this.successMessage = 'Spot başarıyla boşaltıldı.';
        this.isSaving = false;
        
        this.vehicleId = '';
        this.plannedExitTime = '';

        setTimeout(() => {
          this.router.navigate(['/admin/adminparkingspotslist']);
          this.loadSpotDetails();
        }, 1000);
      },
      error: (error) => {
        console.error('Kiralama silinirken hata:', error);
        this.error = error.error?.Message || 'Spot boşaltılamadı.';
        this.isSaving = false;
      }
    });
  }

  toggleActiveStatus(): void {
    const newStatus = !this.currentSpot?.isActive;
    
    this.isSaving = true;
    this.error = '';
    this.successMessage = '';

    
    this.parkingSpotService.toggleParkingSpotStatus(
      this.autoParkId,
      this.spotId,
      newStatus,
      this.token
    ).subscribe({
      next: (response) => {
        this.spinnerService.showSpinner(SpinnerType.SquareJellyBox, 2000);
       
        this.successMessage = `Spot ${newStatus ? 'kullanıma açıldı' : 'kullanım dışı'}.`;
        this.isSaving = false;

        if (!newStatus && this.currentSpot?.isOccupied) {
          this.parkingSpotService.deleteCurrentRental(this.autoParkId, this.spotId).subscribe({
            next: () => {
           
              this.vehicleId = '';
              this.plannedExitTime = '';
              setTimeout(() => {
                this.loadSpotDetails();
              }, 1000);
            },
            error: (err) => {
              console.error('Rental silinemedi:', err);
            }
          });
        } else {
          setTimeout(() => {
            this.loadSpotDetails();
          }, 1000);
        }
      },
      error: (error) => {
        console.error('Durum değiştirilirken hata:', error);
        this.error = error.error?.Message || 'Spot durumu değiştirilemedi.';
        this.isSaving = false;
      }
    });
  }

  // ============================================
  // HELPER METHODS
  // ============================================

  getSpotTypeIcon(spotType: ParkingSpotType): string {
    const iconMap = {
      [ParkingSpotType.Standard]: '🚗',
      [ParkingSpotType.Motorcycle]: '🏍️',
      [ParkingSpotType.Bicycle]: '🚲',
      [ParkingSpotType.Truck]: '🚛',
      [ParkingSpotType.Electric]: '⚡',
      [ParkingSpotType.DisabledCar]: '♿'
    };
    return iconMap[spotType] || '🚗';
  }

  getSpotTypeName(spotType: ParkingSpotType): string {
    const nameMap = {
      [ParkingSpotType.Standard]: 'Standart Araç',
      [ParkingSpotType.Motorcycle]: 'Motosiklet',
      [ParkingSpotType.Bicycle]: 'Bisiklet',
      [ParkingSpotType.Truck]: 'Kamyon',
      [ParkingSpotType.Electric]: 'Elektrikli Araç',
      [ParkingSpotType.DisabledCar]: 'Engelli Araç'
    };
    return nameMap[spotType] || 'Standart Araç';
  }

  getSpotTypeColor(spotType: ParkingSpotType): string {
    const colorMap = {
      [ParkingSpotType.Standard]: '#6c757d',
      [ParkingSpotType.Motorcycle]: '#fd7e14',
      [ParkingSpotType.Bicycle]: '#20c997',
      [ParkingSpotType.Truck]: '#dc3545',
      [ParkingSpotType.Electric]: '#28a745',
      [ParkingSpotType.DisabledCar]: '#007bff'
    };
    return colorMap[spotType] || '#6c757d';
  }

  formatDate(date: Date | undefined): string {
    if (!date) return '-';
    return new Date(date).toLocaleString('tr-TR');
  }

  formatDateTimeForInput(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  }

  calculateParkingDuration(): string {
    if (!this.plannedExitTime) return '';
    
    const now = new Date();
    const exitTime = new Date(this.plannedExitTime);
    const diffMs = exitTime.getTime() - now.getTime();
    
    if (diffMs <= 0) return '';
    
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffHours > 0) {
      return `${diffHours} saat ${diffMinutes} dakika`;
    } else {
      return `${diffMinutes} dakika`;
    }
  }

  // ============================================
  // NAVIGATION METHODS
  // ============================================

  goBack(): void {
    this.router.navigate(['/admin/adminparkingspotslist']);
  }

  refreshSpot(): void {
    this.loadSpotDetails();
  }

  // ============================================
  // VALIDATION METHODS
  // ============================================

  isVehicleIdValid(): boolean {
    return this.vehicleId.trim().length >= 3;
  }

  isPlannedExitTimeValid(): boolean {
    if (!this.plannedExitTime) return false;
    const selectedDate = new Date(this.plannedExitTime);
    const now = new Date();
    return selectedDate > now;
  }

  canOccupySpot(): boolean {
    return !this.currentSpot?.isOccupied && 
           this.currentSpot?.isActive === true && 
           this.isVehicleIdValid() && 
           this.isPlannedExitTimeValid() &&
           !this.isSaving;
  }

  canFreeSpot(): boolean {
    return this.currentSpot?.isOccupied === true && 
           !this.isSaving;
  }

  canToggleActive(): boolean {
    return !this.isSaving;
  }
}