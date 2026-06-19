import { Component, OnInit } from '@angular/core';
import { AutoParkService } from '../../../services/auto-park.service';
import { AutoPark } from '../../../models/auto-park.model';
import { Router } from '@angular/router';
import { SpinnerService, SpinnerType } from '../../../services/spinner.service';
import { AuthService } from '../../../services/auth.service';
import { ChangeDetectorRef } from '@angular/core';

@Component({
  selector: 'app-auto-park-list',
  templateUrl: './auto-park-list.component.html',
  styleUrls: ['./auto-park-list.component.css'],
  standalone: false
})
export class AutoParkListComponent implements OnInit {
  autoParks: AutoPark[] = [];
  filteredAutoParks: AutoPark[] = []; // ✅ Filtrelenmiş liste
  loading = false;
  error: string | null = null;
  errorMessage: string = '';

  // ✅ Filtre için değişkenler
  selectedCity: string = '';
  selectedDistrict: string = '';
  availableCities: string[] = [];
  availableDistricts: string[] = [];
  allDistricts: Map<string, string[]> = new Map(); // Şehir -> İlçeler mapping

  constructor(
    private autoParkService: AutoParkService, 
    private router: Router, 
    private spinnerService: SpinnerService,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) { }

  async ngOnInit() {
    await this.loadAutoParks();
  }

  async loadAutoParks() {
    this.loading = true;
    this.error = null;
    this.spinnerService.showSpinner(SpinnerType.SquareJellyBox, 5000);
   
    (await this.autoParkService.getAllAutoParks()).subscribe({
      next: (response: any) => {
        const data = response.data || response;
        
        if (Array.isArray(data)) {
          this.autoParks = data;
          this.filteredAutoParks = [...data]; // ✅ Başlangıçta tüm listeyi göster
          this.extractCitiesAndDistricts(); // ✅ Şehir ve ilçeleri çıkar
        } else {
          this.error = 'Invalid data format received';
        }
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = err.error;
        this.loading = false;
      }
    });
  }

  // ✅ Otoparklerden benzersiz şehir ve ilçeleri çıkar
  private extractCitiesAndDistricts(): void {
    const citiesSet = new Set<string>();
    const districtsMap = new Map<string, Set<string>>();

    this.autoParks.forEach(park => {
      const city = park?.info?.city;
      const district = park?.info?.district;

      if (city) {
        citiesSet.add(city);

        if (!districtsMap.has(city)) {
          districtsMap.set(city, new Set<string>());
        }

        if (district) {
          districtsMap.get(city)?.add(district);
        }
      }
    });

    // Şehirleri alfabetik sırala
    this.availableCities = Array.from(citiesSet).sort((a, b) => 
      a.localeCompare(b, 'tr')
    );

    // İlçeleri şehir bazında sakla
    this.allDistricts.clear();
    districtsMap.forEach((districts, city) => {
      this.allDistricts.set(
        city, 
        Array.from(districts).sort((a, b) => a.localeCompare(b, 'tr'))
      );
    });


  }

  // ✅ Şehir seçildiğinde
  onCityChange(): void {
   
    
    // İlçe seçimini sıfırla
    this.selectedDistrict = '';
    
    // Seçilen şehre ait ilçeleri getir
    if (this.selectedCity) {
      this.availableDistricts = this.allDistricts.get(this.selectedCity) || [];
    } else {
      this.availableDistricts = [];
    }
    
    // Filtrelemeyi uygula
    this.applyFilters();
  }

  // ✅ İlçe seçildiğinde
  onDistrictChange(): void {
   
    this.applyFilters();
  }

  // ✅ Filtreleri uygula
  private applyFilters(): void {
    this.filteredAutoParks = this.autoParks.filter(park => {
      const cityMatch = !this.selectedCity || park?.info?.city === this.selectedCity;
      const districtMatch = !this.selectedDistrict || park?.info?.district === this.selectedDistrict;
      
      return cityMatch && districtMatch;
    });


  }

  // ✅ Filtreleri temizle
  clearFilters(): void {
    this.selectedCity = '';
    this.selectedDistrict = '';
    this.availableDistricts = [];
    this.filteredAutoParks = [...this.autoParks];
    
   
  }

  async toggleStatus(autoPark: AutoPark): Promise<void> {
    autoPark.info.isActive = !autoPark.info.isActive;
    (await this.autoParkService.toggleAutoParkStatus(autoPark.id ?? "", autoPark)).subscribe({
      next: (response) => {   
        this.loadAutoParks();     
        autoPark.info.isActive = !autoPark.info.isActive;
      },
      error: (err) => {
        this.error = 'Failed to update auto park status';
        alert('Status güncellenirken bir hata oluştu');
      }
    });
  }

  onEditClick(autoPark: any) {
    this.router.navigate(['admin/autopark/edit', autoPark.id]);
  }
}