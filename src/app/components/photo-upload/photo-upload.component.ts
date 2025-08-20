// photo-upload.component.ts - BOOTSTRAP MODAL İLE GÜNCELLENMİŞ

import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-photo-upload',
  templateUrl: './photo-upload.component.html',
  styleUrls: ['./photo-upload.component.css'],
  standalone: false
})
export class PhotoUploadComponent implements OnInit, OnDestroy {
  @Input() photos: any[] = [];
  @Input() maxPhotos: number = 10;
  @Input() maxFileSize: number = 5 * 1024 * 1024; // 5MB
  @Input() acceptedFormats: string[] = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  @Input() isUploading: boolean = false;
  @Input() uploadProgress: number = 0;

  @Output() photosChanged = new EventEmitter<any[]>();
  @Output() photoUploaded = new EventEmitter<any>();
  @Output() photoRemoved = new EventEmitter<number>();
  @Output() mainPhotoChanged = new EventEmitter<number>();
  @Output() photosReordered = new EventEmitter<any[]>();

  // Modal için state - parking-spots-step örneğindeki gibi sadece boolean ve index
  isImageModalOpen = false;
  selectedImageIndex: number | null = null;
  selectedImage: any = null;

  private subscriptions: Subscription[] = [];

  ngOnInit(): void {
    this.setupPhotoListeners();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
    this.closeImageModal(); // Modal'ı temizle
  }

  private setupPhotoListeners(): void {
    // Photo changes'i dinle (eğer gerekirse)
    // Bu kısım isteğe bağlı - mevcut photo management'inizi koruyabilirsiniz
  }

  // ============================================
  // BOOTSTRAP MODAL METHODS - PARKING-SPOTS-STEP GİBİ
  // ============================================
  
  openImageModal(photo: any, index: number): void {
    this.selectedImage = photo;
    this.selectedImageIndex = index;
    this.isImageModalOpen = true;
  }

  closeImageModal(): void {
    this.isImageModalOpen = false;
    this.selectedImage = null;
    this.selectedImageIndex = null;
  }

  // Modal kapatırken onay iste (eğer değişiklik varsa)
  closeImageModalWithConfirmation(): void {
    // Photo modalda genelde değişiklik olmaz ama isterseniz ekleyebilirsiniz
    this.closeImageModal();
  }

  // ============================================
  // PHOTO ACTION METHODS - MEVCUT METODLARINIZI KORUYUN
  // ============================================

  setAsMainPhoto(index: number): void {
    if (index >= 0 && index < this.photos.length) {
      // Önce tüm fotoğrafları main olmaktan çıkar
      this.photos.forEach(photo => photo.isMain = false);
      
      // Seçilen fotoğrafı main yap
      this.photos[index].isMain = true;
      
      // Event emit et
      this.mainPhotoChanged.emit(index);
      this.photosChanged.emit([...this.photos]);
    }
  }

  removePhoto(index: number): void {
    if (index >= 0 && index < this.photos.length) {
      const removedPhoto = this.photos[index];
      this.photos.splice(index, 1);
      
      // Eğer silinen fotoğraf main ise ve başka fotoğraf varsa, ilkini main yap
      if (removedPhoto.isMain && this.photos.length > 0) {
        this.photos[0].isMain = true;
        this.mainPhotoChanged.emit(0);
      }
      
      this.photoRemoved.emit(index);
      this.photosChanged.emit([...this.photos]);
      
      // Modal açıksa kapat
      if (this.selectedImageIndex === index) {
        this.closeImageModal();
      }
    }
  }

  downloadImage(photo: any): void {
    if (photo && photo.url) {
      const link = document.createElement('a');
      link.href = photo.url;
      link.download = photo.name || 'photo';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  }

  confirmRemoveImage(index: number): void {
    const confirmed = confirm('Bu fotoğrafı silmek istediğinizden emin misiniz?');
    if (confirmed) {
      this.removePhoto(index);
      this.closeImageModal();
    }
  }

  // ============================================
  // DRAG & DROP METHODS - MEVCUT METODLARINIZI KORUYUN
  // ============================================

  onDrop(event: any): void {
    // CDK drag drop event'ini handle edin
    // Mevcut drag & drop logic'inizi burada koruyun
    const previousIndex = event.previousIndex;
    const currentIndex = event.currentIndex;
    
    if (previousIndex !== currentIndex) {
      // Array'i yeniden sırala
      const item = this.photos.splice(previousIndex, 1)[0];
      this.photos.splice(currentIndex, 0, item);
      
      // Main photo index'ini güncelle
      this.updateMainPhotoAfterReorder();
      
      this.photosReordered.emit([...this.photos]);
      this.photosChanged.emit([...this.photos]);
    }
  }

  private updateMainPhotoAfterReorder(): void {
    const mainPhotoIndex = this.photos.findIndex(photo => photo.isMain);
    if (mainPhotoIndex !== -1) {
      this.mainPhotoChanged.emit(mainPhotoIndex);
    }
  }

  // ============================================
  // FILE UPLOAD METHODS - MEVCUT METODLARINIZI KORUYUN
  // ============================================

  onFileSelected(event: any): void {
    const files = event.target.files;
    if (files && files.length > 0) {
      this.handleFiles(files);
    }
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
  }

  onFileDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleFiles(files);
    }
  }

  private handleFiles(files: FileList): void {
    Array.from(files).forEach(file => {
      if (this.validateFile(file) && this.photos.length < this.maxPhotos) {
        this.processFile(file);
      }
    });
  }

  private validateFile(file: File): boolean {
    // File validation logic'inizi buraya ekleyin
    if (!this.acceptedFormats.includes(file.type)) {
      alert(`Desteklenmeyen dosya formatı: ${file.type}`);
      return false;
    }
    
    if (file.size > this.maxFileSize) {
      alert(`Dosya boyutu çok büyük: ${(file.size / 1024 / 1024).toFixed(2)}MB`);
      return false;
    }
    
    return true;
  }

  private processFile(file: File): void {
    const reader = new FileReader();
    reader.onload = (e: any) => {
      const newPhoto = {
        url: e.target.result,
        name: file.name,
        size: file.size,
        type: file.type,
        isMain: this.photos.length === 0, // İlk fotoğraf otomatik main olur
        file: file
      };
      
      this.photos.push(newPhoto);
      this.photoUploaded.emit(newPhoto);
      this.photosChanged.emit([...this.photos]);
    };
    reader.readAsDataURL(file);
  }

  // ============================================
  // HELPER METHODS - MEVCUT METODLARINIZI KORUYUN
  // ============================================

  canAddMorePhotos(): boolean {
    return this.photos.length < this.maxPhotos;
  }

  getMainPhoto(): any {
    return this.photos.find(photo => photo.isMain) || this.photos[0];
  }

  isMainPhoto(index: number): boolean {
    return this.photos[index]?.isMain || false;
  }

  getPhotoCount(): number {
    return this.photos.length;
  }

  getPhotoSizeFormatted(size: number): string {
    return (size / 1024 / 1024).toFixed(2) + ' MB';
  }

  getAcceptedFormatsString(): string {
    return this.acceptedFormats.join(', ');
  }

  // ============================================
  // VALIDATION METHODS
  // ============================================

  isPhotoListValid(): boolean {
    return this.photos.length > 0 && this.photos.length <= this.maxPhotos;
  }

  hasMainPhoto(): boolean {
    return this.photos.some(photo => photo.isMain);
  }
}