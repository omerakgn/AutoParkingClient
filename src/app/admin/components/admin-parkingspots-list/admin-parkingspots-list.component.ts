// admin-parkingspots-list.component.ts
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ParkingSpotType } from '../../../enums/parkingspottype';
import { ParkingSpotService } from '../../../services/parking-spot.service';
import { ParkingSpot } from '../../../models/parkingSpot';
import { NgxSpinnerService } from 'ngx-spinner';
import { AutoParkService } from '../../../services/auto-park.service'; // AutoPark servisinizi ekleyin
import { AutoPark } from '../../../models/auto-park.model'; // AutoPark modelinizi ekleyin

@Component({
  selector: 'app-admin-parkingspots-list',
  templateUrl: './admin-parkingspots-list.component.html',
  standalone: false,
  styleUrls: ['./admin-parkingspots-list.component.css']
})
export class AdminParkingspotsListComponent implements OnInit {
  
  // Otopark listesi
  autoParks: AutoPark[] = [];
  selectedAutoPark: AutoPark | null = null;
  
  parkingSpots: ParkingSpot[] = [];
  filteredSpots: ParkingSpot[] = [];
  isLoading: boolean = false;
  isLoadingAutoParks: boolean = false;
  error: string = '';
  autoParkId: string | null = null;
  
  // Filtreleme
  selectedFilter: 'all' | 'occupied' | 'available' | 'active' | 'inactive' = 'all';
  selectedFloor: number | null = null;
  selectedSpotType: ParkingSpotType | null = null;
  
  // Arama ve Sıralama
  searchSpotNumber: string = '';
  sortOption: string = 'spotNumber-asc';
  
  // Enums
  ParkingSpotType = ParkingSpotType;

  constructor(
    private parkingSpotService: ParkingSpotService,
    private autoParkService: AutoParkService,
    private router: Router,
    private spinner: NgxSpinnerService
  ) { }

  ngOnInit(): void {
    this.loadUserAutoParks();
  }

  // ============================================
  // OTOPARK YÖNETİMİ
  // ============================================

loadUserAutoParks(): void {
  this.isLoadingAutoParks = true;
  this.spinner.show();
  
  this.autoParkService.getAllAutoParks().subscribe({
    next: (response: any) => {
      
      
      // ✅ Response'u array'e çevir
      if (Array.isArray(response)) {
        this.autoParks = response;
      } else if (response && response.data && Array.isArray(response.data)) {
        // Eğer data içinde geliyorsa
        this.autoParks = response.data;
      } else if (response && typeof response === 'object') {
        // Eğer object geliyorsa, array'e çevir
        this.autoParks = [response];
      } else {
        console.warn('Unexpected response format:', response);
        this.autoParks = [];
      }
      
      
      
      // Eğer sadece 1 otopark varsa otomatik seç
      if (this.autoParks.length === 1) {
        this.onAutoParkChange(this.autoParks[0].id!);
      }
      
      this.isLoadingAutoParks = false;
      this.spinner.hide();
    },
    error: (error) => {
      console.error('AutoParks yüklenirken hata:', error);
      this.error = 'Otoparklarınız yüklenirken bir hata oluştu.';
      this.autoParks = []; // ✅ Hata durumunda boş array
      this.isLoadingAutoParks = false;
      this.spinner.hide();
    }
  });
}
  onAutoParkChange(autoParkId: string): void {
    if (!autoParkId) {
      this.selectedAutoPark = null;
      this.parkingSpots = [];
      this.filteredSpots = [];
      return;
    }

    this.autoParkId = autoParkId;
    this.selectedAutoPark = this.autoParks.find(ap => ap.id === autoParkId) || null;
    
    // Seçilen otoparkın spotlarını yükle
    this.loadParkingSpots();
  }

  loadParkingSpots(): void {
    this.spinner.show();
    this.isLoading = true;
    this.error = '';
    
    if (!this.autoParkId) {
      this.error = 'Lütfen bir otopark seçin';
      this.isLoading = false;
      this.spinner.hide();
      return;
    }

   
    this.parkingSpotService.getParkingSpotsByAutoParkId(this.autoParkId).subscribe({
      next: (parkingSpots: ParkingSpot[]) => {
       
        
        if (Array.isArray(parkingSpots)) {
          this.parkingSpots = parkingSpots;
       
        } else {
         
          this.parkingSpots = [];
        }
        
        this.applyFiltersAndSort();
        this.isLoading = false;
        this.spinner.hide();
      },
      error: (error) => {
        console.error('Parking spots yüklenirken hata:', error);
        this.handleError(error);
        this.isLoading = false;
        this.spinner.hide();
      }
    });
  }

  private handleError(error: any): void {
    if (error.status === 404) {
      this.error = 'Bu otoparka ait spot bulunamadı.';
    } else if (error.status === 401) {
      this.error = 'Oturum süreniz dolmuş. Lütfen tekrar giriş yapın.';
      setTimeout(() => {
        this.router.navigate(['/login']);
      }, 2000);
    } else if (error.status === 403) {
      this.error = 'Bu işlem için yetkiniz bulunmuyor.';
    } else if (error.status === 0) {
      this.error = 'Sunucuya bağlanılamıyor. İnternet bağlantınızı kontrol edin.';
    } else {
      this.error = `Parking spots yüklenirken hata oluştu. (${error.status})`;
    }
  }

  // ============================================
  // ARAMA VE SIRALAMA
  // ============================================

  onSearchChange(): void {
    this.applyFiltersAndSort();
  }

  onSortChange(): void {
    this.applyFiltersAndSort();
  }

  clearSearch(): void {
    this.searchSpotNumber = '';
    this.applyFiltersAndSort();
  }

  // ============================================
  // FİLTRELEME VE SIRALAMA
  // ============================================

  applyFiltersAndSort(): void {


    this.filteredSpots = this.parkingSpots.filter(spot => {
      if (this.searchSpotNumber && 
          !spot.spotNumber.toLowerCase().includes(this.searchSpotNumber.toLowerCase())) {
        return false;
      }

      if (this.selectedFilter === 'occupied' && !spot.isOccupied) return false;
      if (this.selectedFilter === 'available' && spot.isOccupied) return false;
      if (this.selectedFilter === 'active' && !spot.isActive) return false;
      if (this.selectedFilter === 'inactive' && spot.isActive) return false;
      
      if (this.selectedFloor !== null && this.selectedFloor !== undefined && 
          spot.floor !== this.selectedFloor) {
        return false;
      }
      
      if (this.selectedSpotType !== null && this.selectedSpotType !== undefined && 
          spot.spotType !== this.selectedSpotType) {
        return false;
      }
      
      return true;
    });

    this.sortSpots();

  }

  private sortSpots(): void {
    switch (this.sortOption) {
      case 'spotNumber-asc':
        this.filteredSpots.sort((a, b) => this.compareAlphanumeric(a.spotNumber, b.spotNumber));
        break;
      case 'spotNumber-desc':
        this.filteredSpots.sort((a, b) => this.compareAlphanumeric(b.spotNumber, a.spotNumber));
        break;
      case 'floor-asc':
        this.filteredSpots.sort((a, b) => a.floor - b.floor);
        break;
      case 'floor-desc':
        this.filteredSpots.sort((a, b) => b.floor - a.floor);
        break;
      case 'status':
        this.filteredSpots.sort((a, b) => {
          if (a.isOccupied === b.isOccupied) return 0;
          return a.isOccupied ? -1 : 1;
        });
        break;
    }
  }

  private compareAlphanumeric(a: string, b: string): number {
    const reA = /[^a-zA-Z]/g;
    const reN = /[^0-9]/g;
    
    const aA = a.replace(reA, '');
    const bA = b.replace(reA, '');
    
    if (aA === bA) {
      const aN = parseInt(a.replace(reN, ''), 10);
      const bN = parseInt(b.replace(reN, ''), 10);
      return aN === bN ? 0 : aN > bN ? 1 : -1;
    } else {
      return aA > bA ? 1 : -1;
    }
  }

  onFilterChange(): void {
    this.applyFiltersAndSort();
  }

  clearAllFilters(): void {
    this.searchSpotNumber = '';
    this.selectedFilter = 'all';
    this.selectedFloor = null;
    this.selectedSpotType = null;
    this.sortOption = 'spotNumber-asc';
    this.applyFiltersAndSort();
  }

  hasActiveFilters(): boolean {
    return this.searchSpotNumber !== '' ||
           this.selectedFilter !== 'all' ||
           this.selectedFloor !== null ||
           this.selectedSpotType !== null ||
           this.sortOption !== 'spotNumber-asc';
  }

  // ============================================
  // NAVİGASYON
  // ============================================

  viewSpotDetails(spot: ParkingSpot): void {
    this.router.navigate(['/admin/updateparkingspot'], {
      queryParams: { 
        autoParkId: this.autoParkId, 
        spotId: spot.id 
      }
    });
  }

  refreshList(): void {
    if (this.autoParkId) {
      this.loadParkingSpots();
    }
  }

  // ============================================
  // HELPER METODLAR
  // ============================================

  getSpotTypeColor(spotType: ParkingSpotType): string {
    switch (spotType) {
      case ParkingSpotType.Standard: return '#6c757d';
      case ParkingSpotType.Motorcycle: return '#fd7e14';
      case ParkingSpotType.Bicycle: return '#20c997';
      case ParkingSpotType.Truck: return '#dc3545';
      case ParkingSpotType.Electric: return '#28a745';
      case ParkingSpotType.DisabledCar: return '#007bff';
      default: return '#6c757d';
    }
  }

  getSpotTypeIcon(spotType: ParkingSpotType): string {
    switch (spotType) {
      case ParkingSpotType.Standard: return '🚗';
      case ParkingSpotType.Motorcycle: return '🏍️';
      case ParkingSpotType.Bicycle: return '🚲';
      case ParkingSpotType.Truck: return '🚛';
      case ParkingSpotType.Electric: return '⚡';
      case ParkingSpotType.DisabledCar: return '♿';
      default: return '🚗';
    }
  }

  getSpotTypeName(spotType: ParkingSpotType): string {
    switch (spotType) {
      case ParkingSpotType.Standard: return 'Standart Araç';
      case ParkingSpotType.Motorcycle: return 'Motosiklet';
      case ParkingSpotType.Bicycle: return 'Bisiklet';
      case ParkingSpotType.Truck: return 'Kamyon';
      case ParkingSpotType.Electric: return 'Elektrikli Araç';
      case ParkingSpotType.DisabledCar: return 'Engelli Araç';
      default: return 'Standart Araç';
    }
  }

  // ============================================
  // İSTATİSTİKLER
  // ============================================

  getOccupiedCount(): number {
    return this.parkingSpots.filter(spot => spot.isOccupied && spot.isActive).length;
  }

  getAvailableCount(): number {
    return this.parkingSpots.filter(spot => !spot.isOccupied && spot.isActive).length;
  }

  getActiveCount(): number {
    return this.parkingSpots.filter(spot => spot.isActive).length;
  }

  getTotalCount(): number {
    return this.parkingSpots.length;
  }

  getOccupancyRate(): number {
    const activeSpots = this.getActiveCount();
    if (activeSpots === 0) return 0;
    return Math.round((this.getOccupiedCount() / activeSpots) * 100);
  }

  getSpotCountByType(spotType: ParkingSpotType): number {
    return this.parkingSpots.filter(spot => spot.spotType === spotType && spot.isActive).length;
  }

  getOccupiedCountByType(spotType: ParkingSpotType): number {
    return this.parkingSpots.filter(spot => 
      spot.spotType === spotType && spot.isOccupied && spot.isActive
    ).length;
  }

  getFloors(): number[] {
    const floors = [...new Set(this.parkingSpots.map(spot => spot.floor))];
    return floors.sort((a, b) => a - b);
  }

  getSpotTypes(): ParkingSpotType[] {
    return Object.values(ParkingSpotType);
  }

  getAvailableSpotTypes(): ParkingSpotType[] {
    const availableTypes = [...new Set(this.parkingSpots.map(spot => spot.spotType))];
    return availableTypes;
  }

  trackBySpotId(index: number, spot: ParkingSpot): string {
    return spot.id || index.toString();
  }

  trackByAutoParkId(index: number, autoPark: AutoPark): string {
    return autoPark.id || index.toString();
  }
}