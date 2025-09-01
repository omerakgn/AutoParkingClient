import { Component, OnInit, OnDestroy, Output, EventEmitter, Input, AfterViewInit, ViewChild } from '@angular/core';
import { GoogleMap } from '@angular/google-maps';
import { ConfirmDialogService } from '../../services/confirm-dialog.service';
import { ToastrService } from '../../services/toastr.service';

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

  @ViewChild(GoogleMap) map!: GoogleMap;

  // Google Maps configuration - LAZY INITIALIZATION
  center: google.maps.LatLngLiteral = { lat: this.initialLatitude, lng: this.initialLongitude };
  zoom = this.initialZoom;
  mapOptions: google.maps.MapOptions | null = null;

  // Marker configurations - NULL ile başla, sonra set et
  userLocationMarkerOptions: google.maps.MarkerOptions | null = null;
  selectedLocationMarkerOptions: google.maps.MarkerOptions | null = null;

  // Component state
  selectedLocation?: LocationCoordinates;
  userLocation?: LocationCoordinates;
  isLoadingLocation: boolean = false;
  isMapLoaded: boolean = false;
  
  // Marker positions for Angular Google Maps
  userLocationPosition?: google.maps.LatLngLiteral;
  selectedLocationPosition?: google.maps.LatLngLiteral;
  
  // Info window content - Sadece text
  userLocationInfoContent = 'Mevcut Konumunuz';
  selectedLocationInfoContent = '';

  constructor(private confirmDialog: ConfirmDialogService,private toastrService: ToastrService)
  {}
  ngOnInit(): void {
    // Google Maps API'sinin tam olarak yüklenmesini bekle
    this.waitForGoogleMapsAPI().then(() => {
      this.initializeMapOptions();
      this.initializeMarkerOptions();
    });
    console.log("SELECTEDLOCATİONPOSITION: " , ) //EN SON BUNU EKLEDİN !!!
  }

  ngAfterViewInit(): void {
    // Google Maps API'sinin yüklenmesini bekle
    this.waitForGoogleMapsAPI().then(() => {
      setTimeout(() => {
        if (this.useUserLocation) {
          this.getUserLocation();
        } else {
          this.initializeMap(this.initialLatitude, this.initialLongitude);
        }
        
        // Mevcut konumu kontrol et
        this.checkForExistingLocation();
      }, 200);
    });
  }

  ngOnDestroy(): void {
    // Angular Google Maps otomatik cleanup yapar
  }

  private waitForGoogleMapsAPI(): Promise<void> {
    return new Promise((resolve) => {
      if (typeof google !== 'undefined' && google.maps && google.maps.SymbolPath && google.maps.MapTypeId) {
        console.log('Google Maps API zaten yüklü');
        resolve();
        return;
      }

      console.log('Google Maps API bekleniyor...');
      const checkInterval = setInterval(() => {
        if (typeof google !== 'undefined' && google.maps && google.maps.SymbolPath && google.maps.MapTypeId) {
          console.log('Google Maps API yüklendi');
          clearInterval(checkInterval);
          resolve();
        }
      }, 100);

      // 10 saniye timeout
      setTimeout(() => {
        clearInterval(checkInterval);
        console.error('Google Maps API yüklenemedi - timeout');
        resolve(); // Yine de devam et
      }, 10000);
    });
  }

  private initializeMapOptions(): void {
    if (typeof google === 'undefined' || !google.maps) {
      console.warn('Google Maps API hala yüklenmedi');
      return;
    }

    this.mapOptions = {
      mapTypeId: google.maps.MapTypeId.ROADMAP,
      mapTypeControl: true,
      mapTypeControlOptions: {
        style: google.maps.MapTypeControlStyle.HORIZONTAL_BAR,
        position: google.maps.ControlPosition.TOP_CENTER,
      },
      zoomControl: true,
      zoomControlOptions: {
        position: google.maps.ControlPosition.RIGHT_CENTER,
      },
      scaleControl: true,
      streetViewControl: true,
      streetViewControlOptions: {
        position: google.maps.ControlPosition.RIGHT_TOP,
      },
      fullscreenControl: true,
      gestureHandling: 'cooperative'
    };

    console.log('Map options oluşturuldu');
  }

  private initializeMarkerOptions(): void {
    if (typeof google === 'undefined' || !google.maps) {
      console.warn('Google Maps API hala yüklenmedi');
      return;
    }

    // Google Maps yüklendikten sonra marker options'ları oluştur
    this.userLocationMarkerOptions = {
      icon: {
        path: google.maps.SymbolPath.CIRCLE,
        fillColor: '#4285F4',
        fillOpacity: 1,
        strokeColor: '#ffffff',
        strokeWeight: 3,
        scale: 8
      },
      title: 'Mevcut Konumunuz',
      zIndex: 1000
    };

    this.selectedLocationMarkerOptions = {
      icon: {
        url: 'data:image/svg+xml;base64,' + btoa(`
          <svg xmlns="http://www.w3.org/2000/svg" width="30" height="40" viewBox="0 0 30 40">
            <path d="M15 0C6.716 0 0 6.716 0 15c0 8.284 15 25 15 25s15-16.716 15-25C30 6.716 23.284 0 15 0z" fill="#10B981"/>
            <circle cx="15" cy="15" r="8" fill="white"/>
            <circle cx="15" cy="15" r="4" fill="#10B981"/>
          </svg>
        `),
        scaledSize: new google.maps.Size(30, 40),
        anchor: new google.maps.Point(15, 40)
      },
      title: 'Seçilen Konum',
      animation: google.maps.Animation.DROP,
      zIndex: 999
    };

    console.log('Marker options oluşturuldu');
  }

  private checkForExistingLocation(): void {
    setTimeout(() => {
      // Eğer selectedLocation set edilmişse marker'ı göster
      if (this.selectedLocation) {
        console.log('📍 LocationPicker: Mevcut konum bulundu, marker gösteriliyor:', this.selectedLocation);
        this.selectedLocationPosition = {
          lat: this.selectedLocation.latitude,
          lng: this.selectedLocation.longitude
        };
        this.center = {
          lat: this.selectedLocation.latitude,
          lng: this.selectedLocation.longitude
        };
        this.selectedLocationInfoContent = `Enlem: ${this.selectedLocation.latitude.toFixed(6)}, Boylam: ${this.selectedLocation.longitude.toFixed(6)}`;
        console.log('📍 LocationPicker: Marker pozisyonu set edildi:', this.selectedLocationPosition);
      }
    }, 500); // Harita tamamen yüklenene kadar bekle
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

  private addUserLocationMarker(lat: number, lng: number): void {
    this.userLocationPosition = { lat, lng };
    this.userLocationInfoContent = 'Mevcut Konumunuz';
  }

  private initializeMap(lat: number, lng: number): void {
    this.center = { lat, lng };
    this.zoom = this.initialZoom;
    this.isMapLoaded = true; // Harita yüklendi olarak işaretle
  }

  onMapClick(event: any): void {
    // Angular Google Maps event handling
    const latLng = event.latLng;
    if (latLng) {
      const lat = latLng.lat();
      const lng = latLng.lng();
      this.onLocationClick(lat, lng);
    }
  }

  private onLocationClick(lat: number, lng: number): void {
    // Seçilen konum marker'ını güncelle
    this.selectedLocationPosition = { lat, lng };
    
    // Info window içeriğini güncelle - sadece text
    this.selectedLocationInfoContent = `Enlem: ${lat.toFixed(6)}, Boylam: ${lng.toFixed(6)}`;

    // Seçilen konumu güncelle
    this.selectedLocation = { latitude: lat, longitude: lng };
    
    // Event emit et

    console.log('✅ Konum seçildi:', this.selectedLocation);
  }

  confirmLocation(): void {
    this.confirmDialog.openDialog({
      title: 'Konum Onay',
      message: `Konum bilgisi müşterilerin otoparkınızı bulması için kritik öneme sahiptir. Otopark Konum bilgisinin doğru olduğuna emin misiniz ?`,
      confirmText: 'Evet',
      cancelText: 'Hayır'
    }).subscribe(result => {
      if (result) {
        if (this.selectedLocation) {
        this.locationConfirmed.emit(this.selectedLocation);
        console.log('✅ Konum onaylandı:', this.selectedLocation);
        return;
      }else{ 
        this.toastrService.error("Konum onaylanamadı lütfen tekrar deneyin","Bir sorunla karşılaştık!")
      }

      } else {
        console.log('İşlem iptal edildi.');
      }
    });

    
  }

  clearLocation(): void {
    // Seçili marker'ı kaldır
    this.selectedLocationPosition = undefined;
    this.selectedLocationInfoContent = '';
    this.selectedLocation = undefined;
    this.locationConfirmed.emit(this.selectedLocation);
    this.locationSelected.emit(this.selectedLocation);

    
    
    this.toastrService.info('Seçili konum temizlendi', 'Konum Temizlendi');
  }

  /*getCurrentUserLocation(): void {
    if (this.userLocation) {
      // Kullanıcı konumunu seçili konum yap
      this.selectedLocation = { ...this.userLocation };
      
      // Seçili konum marker'ını kullanıcı konumuna yerleştir
      this.selectedLocationPosition = { 
        lat: this.userLocation.latitude, 
        lng: this.userLocation.longitude 
      };
      
      // Info window içeriğini güncelle - sadece text
      this.selectedLocationInfoContent = `Enlem: ${this.userLocation.latitude.toFixed(6)}, Boylam: ${this.userLocation.longitude.toFixed(6)}`;
      
      // Haritayı kullanıcı konumuna center'la
      this.center = { lat: this.userLocation.latitude, lng: this.userLocation.longitude };
      this.zoom = this.initialZoom;
      
      
      console.log('📍 Mevcut konum seçildi:', this.selectedLocation);
    } else {
      // Kullanıcı konumu yoksa tekrar al
      this.getUserLocation();
    }
  }*/

  // External update metodu
  updateSelectedLocationInfo(lat: number, lng: number): void {
  console.log('📍 LocationPicker: updateSelectedLocationInfo çağrıldı', { lat, lng });
  
  // ÖNCE mevcut durumu kontrol et
  console.log('🔍 MEVCUT DURUM:', {
    selectedLocation: this.selectedLocation,
    selectedLocationPosition: this.selectedLocationPosition,
    center: this.center,
    mapOptions: this.mapOptions,
    selectedLocationMarkerOptions: this.selectedLocationMarkerOptions
  });
  
  // Sadece koordinat metinini set et
  this.selectedLocationInfoContent = `Enlem: ${lat.toFixed(6)}, Boylam: ${lng.toFixed(6)}`;
  
  // Marker pozisyonunu set et
  this.selectedLocationPosition = { lat, lng };
  this.selectedLocation = { latitude: lat, longitude: lng };
  this.center = { lat, lng };
  
  // SONRA yeni durumu kontrol et
  console.log('🔍 YENİ DURUM:', {
    selectedLocation: this.selectedLocation,
    selectedLocationPosition: this.selectedLocationPosition,
    selectedLocationInfoContent: this.selectedLocationInfoContent,
    center: this.center
  });
  
  console.log('📍 LocationPicker: Marker pozisyonu set edildi:', this.selectedLocationPosition);
}

  // Debug metodu - gerekirse kullanın
 debugMarkers(): void {
  console.log('🔍 ===========================================');
  console.log('🔍 DETAYLI MARKER DEBUG:');
  console.log('🔍 ===========================================');
  
  console.log('📊 Component State:', {
    isMapLoaded: this.isMapLoaded,
    isLoadingLocation: this.isLoadingLocation,
    selectedLocation: this.selectedLocation,
    userLocation: this.userLocation
  });
  
  console.log('📍 Marker Positions:', {
    userLocationPosition: this.userLocationPosition,
    selectedLocationPosition: this.selectedLocationPosition
  });
  
  console.log('🎨 Marker Options:', {
    userLocationMarkerOptions: this.userLocationMarkerOptions,
    selectedLocationMarkerOptions: this.selectedLocationMarkerOptions
  });
  
  console.log('📝 Info Content:', {
    userLocationInfoContent: this.userLocationInfoContent,
    selectedLocationInfoContent: this.selectedLocationInfoContent
  });
  
  console.log('🗺️ Map Settings:', {
    center: this.center,
    zoom: this.zoom,
    mapOptions: this.mapOptions
  });
  
  let markerCount = 0;
  if (this.userLocationPosition) {
    markerCount++;
    console.log(`✅ User Marker MEVCUT:`, this.userLocationPosition);
  } else {
    console.log(`❌ User Marker YOK`);
  }
  
  if (this.selectedLocationPosition) {
    markerCount++;
    console.log(`✅ Selected Marker MEVCUT:`, this.selectedLocationPosition);
  } else {
    console.log(`❌ Selected Marker YOK (BU SORUN!)`);
  }
  
  console.log(`📊 Toplam marker sayısı: ${markerCount}`);
  console.log('🔍 ===========================================');
}
}