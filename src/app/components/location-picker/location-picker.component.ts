// location-picker.component.ts
import { Component, OnInit, OnDestroy, Output, EventEmitter, Input, AfterViewInit } from '@angular/core';
import * as L from 'leaflet';

export interface LocationCoordinates {
  latitude: number;
  longitude: number;
}

@Component({
  selector: 'app-location-picker',
  templateUrl: './location-picker.component.html',
  styleUrls: ['./location-picker.component.css'],
  standalone: false
})
export class LocationPickerComponent implements OnInit, AfterViewInit, OnDestroy {
  @Input() initialLatitude: number = 41.0082; // İstanbul koordinatı (fallback)
  @Input() initialLongitude: number = 28.9784;
  @Input() initialZoom: number = 15;
  @Input() useUserLocation: boolean = true; // Kullanıcı konumunu kullan
  
  @Output() locationSelected = new EventEmitter<LocationCoordinates>();
  @Output() locationConfirmed = new EventEmitter<LocationCoordinates>();
  @Output() locationError = new EventEmitter<string>();

  private map!: L.Map;
  private selectedMarker?: L.Marker;
  private userLocationMarker?: L.Marker;
  selectedLocation?: LocationCoordinates;
  userLocation?: LocationCoordinates;
  isLoadingLocation: boolean = false;

  ngOnInit(): void {
    // Leaflet icon fix - CDN'den marker iconları
    this.fixLeafletIconPaths();
  }

  ngAfterViewInit(): void {
    // DOM hazır olduktan sonra haritayı initialize et
    setTimeout(() => {
      if (this.useUserLocation) {
        this.getUserLocation();
      } else {
        this.initializeMap(this.initialLatitude, this.initialLongitude);
      }
    }, 100);
  }

  ngOnDestroy(): void {
    if (this.map) {
      this.map.remove();
    }
  }

  private fixLeafletIconPaths(): void {
    // Leaflet default icon paths fix
    delete (L.Icon.Default.prototype as any)._getIconUrl;
    L.Icon.Default.mergeOptions({
      iconRetinaUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png',
      iconUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png',
      shadowUrl: 'https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png',
      iconSize: [25, 41],
      iconAnchor: [12, 41],
      popupAnchor: [1, -34],
      tooltipAnchor: [16, -28],
      shadowSize: [41, 41]
    });
  }

  private getUserLocation(): void {
    this.isLoadingLocation = true;
    
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;
          
          this.userLocation = {
            latitude: lat,
            longitude: lng
          };
          
          this.isLoadingLocation = false;
          this.initializeMap(lat, lng);
          this.addUserLocationMarker(lat, lng);
        },
        (error) => {
          console.error('Konum alınamadı:', error);
          this.isLoadingLocation = false;
          
          let errorMessage = 'Konum bilgisi alınamadı.';
          
          switch (error.code) {
            case error.PERMISSION_DENIED:
              errorMessage = 'Konum erişimi reddedildi. Lütfen tarayıcı ayarlarından konum iznini açın.';
              break;
            case error.POSITION_UNAVAILABLE:
              errorMessage = 'Konum bilgisi mevcut değil.';
              break;
            case error.TIMEOUT:
              errorMessage = 'Konum alma işlemi zaman aşımına uğradı.';
              break;
          }
          
          this.locationError.emit(errorMessage);
          // Fallback olarak varsayılan konumu kullan
          this.initializeMap(this.initialLatitude, this.initialLongitude);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        }
      );
    } else {
      this.isLoadingLocation = false;
      const errorMessage = 'Bu tarayıcı konum servislerini desteklemiyor.';
      this.locationError.emit(errorMessage);
      // Fallback olarak varsayılan konumu kullan
      this.initializeMap(this.initialLatitude, this.initialLongitude);
    }
  }

  private createUserLocationIcon(): L.DivIcon {
    return L.divIcon({
      html: '<div class="user-location-icon"><div class="user-location-dot"></div></div>',
      iconSize: [28, 28],
      iconAnchor: [14, 14],
      popupAnchor: [0, -14],
      className: 'user-location-marker'
    });
  }

  private createSelectedLocationIcon(): L.DivIcon {
    return L.divIcon({
      html: '<div class="selected-location-icon"><div class="selected-location-dot"></div></div>',
      iconSize: [30, 30],
      iconAnchor: [15, 30],
      popupAnchor: [0, -30],
      className: 'selected-location-marker'
    });
  }

  private addUserLocationMarker(lat: number, lng: number): void {
    // Eğer kullanıcı konum marker'ı zaten varsa, önce kaldır
    if (this.userLocationMarker) {
      this.map.removeLayer(this.userLocationMarker);
    }
    
    this.userLocationMarker = L.marker([lat, lng], { icon: this.createUserLocationIcon() })
      .addTo(this.map)
      .bindPopup('📍 Mevcut Konumunuz', { 
        closeButton: true,
        autoClose: true,
        closeOnClick: true 
      });
  }

  private initializeMap(lat: number, lng: number): void {
    // Harita oluşturma
    this.map = L.map('map', {
      attributionControl: false // Attribution'ı kaldır
    }).setView([lat, lng], this.initialZoom);

    // Standard OpenStreetMap - en güvenilir ve detaylı
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors',
      maxZoom: 19
    }).addTo(this.map);

    // Custom attribution control ekle (sağ alt köşede küçük)
    L.control.attribution({
      position: 'bottomright',
      prefix: false
    }).addAttribution('© OpenStreetMap').addTo(this.map);

    // Harita tıklama olayı
    this.map.on('click', (e: L.LeafletMouseEvent) => {
      this.onMapClick(e);
    });

    // Harita yüklendikten sonra boyutları yenile
    setTimeout(() => {
      this.map.invalidateSize();
    }, 200);
  }

  private onMapClick(e: L.LeafletMouseEvent): void {
    const lat = e.latlng.lat;
    const lng = e.latlng.lng;

    // Önceki seçili marker'ı kaldır
    if (this.selectedMarker) {
      this.map.removeLayer(this.selectedMarker);
    }

    // Yeni seçili konum marker'ı ekle
    this.selectedMarker = L.marker([lat, lng], { icon: this.createSelectedLocationIcon() })
      .addTo(this.map)
      .bindPopup(`
        <div class="popup-content">
          <strong>🎯 Seçilen Konum</strong><br>
          <small>Enlem: ${lat.toFixed(6)}</small><br>
          <small>Boylam: ${lng.toFixed(6)}</small>
        </div>
      `, {
        closeButton: true,
        autoClose: true,
        closeOnClick: true
      });

    // Seçilen konumu güncelle
    this.selectedLocation = { latitude: lat, longitude: lng };
    
    // Event emit et
    this.locationSelected.emit(this.selectedLocation);

    console.log('✅ Konum seçildi:', this.selectedLocation);
  }

  confirmLocation(): void {
    if (this.selectedLocation) {
      this.locationConfirmed.emit(this.selectedLocation);
      console.log('✅ Konum onaylandı:', this.selectedLocation);
    }
  }

  clearLocation(): void {
    // Sadece seçili marker'ı kaldır
    if (this.selectedMarker) {
      this.map.removeLayer(this.selectedMarker);
      this.selectedMarker = undefined;
    }
    
    this.selectedLocation = undefined;
    
    // Tüm popup'ları kapat
    this.map.closePopup();
    
    console.log('🗑️ Seçili konum temizlendi');
  }

  getCurrentUserLocation(): void {
    if (this.userLocation) {
      // Kullanıcı konumunu seçili konum yap
      this.selectedLocation = { ...this.userLocation };
      
      // Mevcut seçili marker'ı kaldır
      if (this.selectedMarker) {
        this.map.removeLayer(this.selectedMarker);
      }
      
      // Kullanıcı konumuna yeni seçili marker ekle
      this.selectedMarker = L.marker([this.userLocation.latitude, this.userLocation.longitude], { icon: this.createSelectedLocationIcon() })
        .addTo(this.map)
        .bindPopup(`
          <div class="popup-content">
            <strong>📍 Mevcut Konumunuz Seçildi</strong><br>
            <small>Enlem: ${this.userLocation.latitude.toFixed(6)}</small><br>
            <small>Boylam: ${this.userLocation.longitude.toFixed(6)}</small>
          </div>
        `, {
          closeButton: true,
          autoClose: true,
          closeOnClick: true
        });
      
      // Haritayı kullanıcı konumuna center'la
      this.map.setView([this.userLocation.latitude, this.userLocation.longitude], this.initialZoom);
      
      // Event emit et
      this.locationSelected.emit(this.selectedLocation);
      
      console.log('📍 Mevcut konum seçildi:', this.selectedLocation);
    } else {
      // Kullanıcı konumu yoksa tekrar al
      this.getUserLocation();
    }
  }

  // Debug metodu - gerekirse kullanın
  debugMarkers(): void {
    let markerCount = 0;
    this.map.eachLayer((layer) => {
      if (layer instanceof L.Marker) {
        markerCount++;
        console.log(`Marker ${markerCount}:`, layer.getLatLng());
      }
    });
    console.log(`Toplam marker sayısı: ${markerCount}`);
  }
}