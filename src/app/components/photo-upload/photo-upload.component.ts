// photo-upload.component.ts - Modal özelliği eklenmiş hali

import { Component, Input, Output, EventEmitter, HostListener, ViewEncapsulation } from '@angular/core';

@Component({
  selector: 'app-photo-upload',
  templateUrl: './photo-upload.component.html',
  styleUrls: ['./photo-upload.component.css'],
  standalone: false,
   encapsulation: ViewEncapsulation.None
})
export class PhotoUploadComponent {
  // Input properties - mevcut özellikler
  @Input() label: string = 'Fotoğraf';
  @Input() maxSize: number = 5 * 1024 * 1024; // 5MB default
  @Input() acceptedTypes: string[] = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
  @Input() placeholder: string = 'Fotoğraf yüklemek için tıklayın';
  @Input() containerWidth: string = '100%';
  @Input() containerHeight: string = '200px';
  @Input() required: boolean = false;
  @Input() disabled: boolean = false;
  @Input() showFileInfo: boolean = true;
  @Input() allowClear: boolean = true;
  @Input() multiple: boolean = true;
  @Input() minFiles: number = 1;
  @Input() maxFiles: number = 10;
  @Input() showPreview: boolean = true;
  @Input() previewColumns: number = 3;

  // Output events - Worker pattern gibi basit
  @Output() filesSelected = new EventEmitter<File[]>();
  @Output() fileCleared = new EventEmitter<number>();
  @Output() allFilesCleared = new EventEmitter<void>();
  @Output() validationError = new EventEmitter<string>();

  // Component state - mevcut özellikler
  selectedFiles: File[] = [];
  previewUrls: string[] = [];
  isDragOver: boolean = false;
  isLoading: boolean = false;

  // Modal için yeni özellikler
  showModal = false;
  modalImageSrc = '';
  modalImageIndex = -1;
  modalImageName = '';

  // Modal açma fonksiyonu
  openImageModal(imageUrl: string, index: number): void {
  console.log('🖼️ GERÇEK MODAL:', {
    imageUrl: imageUrl ? imageUrl.substring(0, 50) + '...' : 'BOŞ URL!',
    index: index,
    urlLength: imageUrl?.length || 0
  });

  this.modalImageSrc = imageUrl;
  this.modalImageIndex = index;
  this.modalImageName = this.selectedFiles[index]?.name || `Resim ${index + 1}`;
  this.showModal = true;
  
  // Body scroll'unu engelle
  document.body.style.overflow = 'hidden';
}

  // Modal kapatma fonksiyonu
  closeModal(): void {
    this.showModal = false;
    this.modalImageSrc = '';
    this.modalImageIndex = -1;
    this.modalImageName = '';
    
    // Body scroll'unu geri aç
    document.body.style.overflow = 'auto';
  }

  // Bir sonraki resme geçme
  nextImage(): void {
    if (this.modalImageIndex < this.previewUrls.length - 1) {
      const nextIndex = this.modalImageIndex + 1;
      this.openImageModal(this.previewUrls[nextIndex], nextIndex);
    }
  }

  // Bir önceki resme geçme
  previousImage(): void {
    if (this.modalImageIndex > 0) {
      const prevIndex = this.modalImageIndex - 1;
      this.openImageModal(this.previewUrls[prevIndex], prevIndex);
    }
  }

  // Klavye kontrolü
  @HostListener('document:keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    if (this.showModal) {
      switch (event.key) {
        case 'Escape':
          this.closeModal();
          break;
        case 'ArrowRight':
          this.nextImage();
          break;
        case 'ArrowLeft':
          this.previousImage();
          break;
      }
    }
  }

  // Modal dışına tıklama ile kapatma
  onModalBackdropClick(event: MouseEvent): void {
    if (event.target === event.currentTarget) {
      this.closeModal();
    }
  }

  // Component destroy edildiğinde modal temizliği
  ngOnDestroy(): void {
    if (this.showModal) {
      document.body.style.overflow = 'auto';
    }
  }

  // Resmi silme fonksiyonu (modal içinden)
  removeImageFromModal(): void {
    this.removeFile(this.modalImageIndex);
    
    // Eğer bu son resimse modal'ı kapat
    if (this.previewUrls.length === 0) {
      this.closeModal();
      return;
    }
    
    // Sonraki resme geç, yoksa öncekine geç
    if (this.modalImageIndex < this.previewUrls.length) {
      this.openImageModal(this.previewUrls[this.modalImageIndex], this.modalImageIndex);
    } else if (this.modalImageIndex > 0) {
      this.previousImage();
    } else {
      this.closeModal();
    }
  }

  // Resmi indirme fonksiyonu
  downloadImage(): void {
    const link = document.createElement('a');
    link.href = this.modalImageSrc;
    link.download = this.modalImageName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  // Mevcut metodlar - File input'u açma
  openFileInput(): void {
    if (this.disabled) return;
    
    const fileInput = document.getElementById('photo-file-input') as HTMLInputElement;
    if (fileInput) {
      fileInput.click();
    }
  }

  // Dosya seçildiğinde
  onFileSelected(event: any): void {
    const files = Array.from(event.target.files) as File[];
    console.log('🖼️ PhotoUpload: Dosyalar seçildi:', files.length);
    
    if (files.length > 0) {
      this.handleFiles(files);
    }
    
    event.target.value = '';
  }

  // Drag & Drop events
  onDragOver(event: DragEvent): void {
    if (this.disabled) return;
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = true;
  }

  onDragLeave(event: DragEvent): void {
    if (this.disabled) return;
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;
  }

  onDrop(event: DragEvent): void {
    if (this.disabled) return;
    event.preventDefault();
    event.stopPropagation();
    this.isDragOver = false;

    const files = Array.from(event.dataTransfer?.files || []) as File[];
    if (files.length > 0) {
      this.handleFiles(files);
    }
  }

  // Çoklu dosya işleme
  private handleFiles(newFiles: File[]): void {
    // Toplam dosya sayısını kontrol et
    const totalFiles = this.selectedFiles.length + newFiles.length;
    if (totalFiles > this.maxFiles) {
      const availableSlots = this.maxFiles - this.selectedFiles.length;
      const errorMessage = `Maksimum ${this.maxFiles} fotoğraf yükleyebilirsiniz. ${availableSlots} slot kaldı.`;
      this.validationError.emit(errorMessage);
      this.showError(errorMessage);
      return;
    }

    // Her dosyayı kontrol et
    const validFiles: File[] = [];
    for (const file of newFiles) {
      if (this.validateFile(file)) {
        validFiles.push(file);
      }
    }

    if (validFiles.length === 0) {
      return;
    }

    // Geçerli dosyaları ekle
    this.selectedFiles.push(...validFiles);
    
    // Önizlemeleri oluştur
    this.createPreviews(validFiles);

    // Parent component'e bildir - Worker pattern gibi basit
    this.filesSelected.emit([...this.selectedFiles]);

    console.log('🖼️ PhotoUpload: Toplam dosya sayısı:', this.selectedFiles.length);
  }

  // Tek dosya validasyonu
  private validateFile(file: File): boolean {
    // Dosya boyutu kontrolü
    if (file.size > this.maxSize) {
      const maxSizeMB = this.maxSize / (1024 * 1024);
      const errorMessage = `${file.name}: Dosya boyutu ${maxSizeMB}MB'dan büyük olamaz`;
      this.validationError.emit(errorMessage);
      this.showError(errorMessage);
      return false;
    }

    // Dosya tipi kontrolü
    if (!this.acceptedTypes.includes(file.type)) {
      const allowedFormats = this.getFormattedAcceptedTypes();
      const errorMessage = `${file.name}: Sadece ${allowedFormats} formatlarında dosya yüklenebilir`;
      this.validationError.emit(errorMessage);
      this.showError(errorMessage);
      return false;
    }

    // Aynı dosya kontrolü
    const duplicate = this.selectedFiles.find(f => 
      f.name === file.name && f.size === file.size
    );
    if (duplicate) {
      const errorMessage = `${file.name}: Bu dosya zaten eklendi`;
      this.validationError.emit(errorMessage);
      this.showError(errorMessage);
      return false;
    }

    return true;
  }

  // Önizleme oluşturma
  private createPreviews(files: File[]): void {
  console.log('🔄 Önizlemeler oluşturuluyor:', files.map(f => f.name));
  this.isLoading = true;
  
  let loadedCount = 0;
  const totalFiles = files.length;

  files.forEach((file, fileIndex) => {
    console.log(`📷 Dosya işleniyor [${fileIndex}]:`, file.name, 'Boyut:', this.formatFileSize(file.size));
    
    const reader = new FileReader();
    
    reader.onload = (e: any) => {
      const result = e.target.result;
      console.log(`✅ Dosya yüklendi [${fileIndex}]:`, file.name, 'URL uzunluğu:', result?.length || 0);
      
      this.previewUrls.push(result);
      loadedCount++;
      
      if (loadedCount === totalFiles) {
        this.isLoading = false;
        console.log('🎉 Tüm önizlemeler hazır:', {
          totalPreviewUrls: this.previewUrls.length,
          totalSelectedFiles: this.selectedFiles.length,
          previewUrlSamples: this.previewUrls.map((url, i) => `[${i}]: ${url ? url.substring(0, 30) + '...' : 'BOŞ'}`)
        });
      }
    };
    
    reader.onerror = (error) => {
      console.error(`❌ Dosya okuma hatası [${fileIndex}]:`, file.name, error);
      loadedCount++;
      this.previewUrls.push('');
      
      if (loadedCount === totalFiles) {
        this.isLoading = false;
      }
      
      this.showError(`${file.name}: Dosya okuma hatası`);
    };
    
    reader.readAsDataURL(file);
  });
}

checkModalState(): void {
  console.log('🔍 Modal durumu kontrol ediliyor:', {
    showModal: this.showModal,
    modalImageSrc: this.modalImageSrc ? 'Mevcut (uzunluk: ' + this.modalImageSrc.length + ')' : 'YOK',
    modalImageIndex: this.modalImageIndex,
    modalImageName: this.modalImageName,
    previewUrls: this.previewUrls.length,
    selectedFiles: this.selectedFiles.length
  });
}

  // Tek dosya silme
  removeFile(index: number): void {
    if (index >= 0 && index < this.selectedFiles.length) {
      const removedFile = this.selectedFiles[index];
      
      this.selectedFiles.splice(index, 1);
      this.previewUrls.splice(index, 1);
      
      // Parent component'e bildir
      this.fileCleared.emit(index);
      this.filesSelected.emit([...this.selectedFiles]);
      
      console.log('🖼️ PhotoUpload: Dosya silindi:', removedFile.name);
    }
  }

  // Tüm dosyaları temizleme
  clearAllFiles(): void {
    this.selectedFiles = [];
    this.previewUrls = [];
    this.isLoading = false;

    // File input'u temizle
    const fileInput = document.getElementById('photo-file-input') as HTMLInputElement;
    if (fileInput) {
      fileInput.value = '';
    }

    // Parent component'e bildir
    this.allFilesCleared.emit();
    this.filesSelected.emit([]);

    console.log('🖼️ PhotoUpload: Tüm dosyalar temizlendi');
  }

  // Utility metodlar
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  getFormattedAcceptedTypes(): string {
    return this.acceptedTypes
      .map(type => type.replace('image/', '').toUpperCase())
      .join(', ');
  }

  private showError(message: string): void {
    alert(message);
  }

  // Getters
  get hasFiles(): boolean {
    return this.selectedFiles.length > 0;
  }

  get isImageLoading(): boolean {
    return this.isLoading;
  }

  get canAddMore(): boolean {
    return this.selectedFiles.length < this.maxFiles;
  }

  get remainingSlots(): number {
    return this.maxFiles - this.selectedFiles.length;
  }

  get isMinimumMet(): boolean {
    return this.selectedFiles.length >= this.minFiles;
  }

  get containerStyles(): { [key: string]: string } {
    return {
      'width': this.containerWidth,
      'height': this.hasFiles ? 'auto' : this.containerHeight
    };
  }

  get acceptAttribute(): string {
    return this.acceptedTypes.join(',');
  }

  get gridColumns(): string {
    return `repeat(${this.previewColumns}, 1fr)`;
  }

  testModal(): void {
  console.log('🔥 TEST MODAL ÇAĞRILIYOR');
  this.showModal = true;
  this.modalImageSrc = 'test-image-url';
  this.modalImageName = 'Test Resim';
  this.modalImageIndex = 0;
}
}