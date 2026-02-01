import { Component, OnInit } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { ParkingSpotType } from '../../../enums/parkingspottype';
import { ParkingSpotService } from '../../../services/parking-spot.service';
import { ParkingSpot } from '../../../models/parkingSpot';
import { WorkerService } from '../../../services/worker.service';
import { NgxSpinner, NgxSpinnerComponent, NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-parkingspots-list',
  templateUrl: './parkingspots-list.component.html',
  standalone: false,
  styleUrls: ['./parkingspots-list.component.css']
})
export class ParkingspotsListComponent implements OnInit {
  
  parkingSpots: ParkingSpot[] = [];
  filteredSpots: ParkingSpot[] = [];
  isLoading: boolean = false;
  error: string = '';
  autoParkId: string = '';
  userId: string = '';
  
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
    private router: Router,
    private route: ActivatedRoute,
    private workerService: WorkerService,
    private spinner: NgxSpinnerService
  ) { }

  ngOnInit(): void {
    
    this.initializeComponent();
  }

  private initializeComponent(): void {

    this.getWorkerId();
  }

  private getWorkerId(): void {
    this.spinner.show();
    this.isLoading = true;
    
    this.route.queryParams.subscribe(params => {
      this.userId = params['Uid'];
    });

    this.workerService.getAutoParkIdByWorkerId(this.userId).subscribe({
      next: (response) => {
     
        
        this.autoParkId = this.extractAutoParkId(response);
        
        if (this.autoParkId) {
         
          this.loadParkingSpots();
        } else {
          this.error = 'Otopark ID bulunamadı.';
          this.isLoading = false;
        }
      },
      error: (error) => {
        console.error('ERROR - Worker otopark bilgisi alınırken hata:', error);
        this.error = 'Otopark bilgisi alınırken bir hata oluştu.';
        this.isLoading = false;
      }
    });
    this.spinner.hide();
  }

  private extractAutoParkId(response: any): string {
    if (typeof response === 'string') {
      return response;
    }
    
    if (response) {
      return response.autoParkId || 
             response.AutoParkId || 
             response.data?.autoParkId || 
             response.data?.AutoParkId || 
             '';
    }
    
    return '';
  }

  loadParkingSpots(): void {
    this.spinner.show();
    this.isLoading = true;
    this.error = '';
    if (!this.autoParkId) {
      this.error = 'Otopark ID bulunamadı';
      this.isLoading = false;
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
      },
      error: (error) => {
        console.error('Parking spots yüklenirken hata:', error);
        this.handleError(error);
        this.isLoading = false;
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


    // Önce filtreleme
    this.filteredSpots = this.parkingSpots.filter(spot => {
      // Arama filtresi
      if (this.searchSpotNumber && 
          !spot.spotNumber.toLowerCase().includes(this.searchSpotNumber.toLowerCase())) {
        return false;
      }

      // Status filter
      if (this.selectedFilter === 'occupied' && !spot.isOccupied) return false;
      if (this.selectedFilter === 'available' && spot.isOccupied) return false;
      if (this.selectedFilter === 'active' && !spot.isActive) return false;
      if (this.selectedFilter === 'inactive' && spot.isActive) return false;
      
      // Floor filter
      if (this.selectedFloor !== null && this.selectedFloor !== undefined && 
          spot.floor !== this.selectedFloor) {
        return false;
      }
      
      // Spot type filter
      if (this.selectedSpotType !== null && this.selectedSpotType !== undefined && 
          spot.spotType !== this.selectedSpotType) {
        return false;
      }
      
      return true;
    });

    // Sonra sıralama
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
          return a.isOccupied ? -1 : 1; // Dolu olanlar önce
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
    this.router.navigate(['/worker/updateparkingspot'], {
      queryParams: { 
        autoParkId: this.autoParkId, 
        spotId: spot.id 
      }
    });
  }

  refreshList(): void {
    this.loadParkingSpots();
  }

  selectAutoPark(): void {
    this.router.navigate(['/worker/select-autopark']);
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
}