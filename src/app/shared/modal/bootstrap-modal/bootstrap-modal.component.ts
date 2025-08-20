import { Component, Input, Output, EventEmitter, OnInit, OnDestroy, ElementRef, ViewChild, AfterViewInit } from '@angular/core';

export type ModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'fullscreen';

@Component({
  selector: 'app-bootstrap-modal',
  standalone: false,
  templateUrl: './bootstrap-modal.component.html',
  styleUrl: './bootstrap-modal.component.css'
})
export class BootstrapModalComponent {

  @Input() modalId: string = 'bootstrapModal';
  @Input() title: string = 'Modal Title';
  @Input() size: ModalSize = 'lg';
  @Input() isVisible: boolean = false;
  @Input() scrollable: boolean = true;
  @Input() showHeader: boolean = true;
  @Input() showFooter: boolean = false;
  @Input() showCloseButton: boolean = true;
  @Input() headerIcon: string = '';
  @Input() closeButtonLabel: string = 'Close';
  @Input() backdropClose: boolean = true;
  @Input() escapeClose: boolean = true;
  @Input() useBootstrapJS: boolean = false;
  @Input() maxBodyHeight: string = '70vh';
  @Input() autoFocus: boolean = true;

  @Output() modalOpened = new EventEmitter<void>();
  @Output() modalClosed = new EventEmitter<void>();
  @Output() modalShown = new EventEmitter<void>();
  @Output() modalHidden = new EventEmitter<void>();
  @Output() backdropClicked = new EventEmitter<void>();

  private escapeKeyListener: ((event: Event) => void) | null = null;
  private scrollPosition: number = 0;
  private bootstrapModalInstance: any = null;
  private initialFocusElement: HTMLElement | null = null;

  ngOnInit(): void {
    this.generateModalId();
  }
  
  ngAfterViewInit(): void {
    if (this.useBootstrapJS) {
      this.initializeBootstrapModal();
    }
  }
  
  ngOnDestroy(): void {
    this.cleanup();
  }
  
  // ============================================
  // PUBLIC METHODS - FIX: Modal visibility kontrolü eklendi
  // ============================================
  
  /**
   * Modal'ı aç
   */
  openModal(): void {
    console.log('🔥 Bootstrap Modal açılıyor...');
    
    if (this.isVisible) {
      console.log('⚠️ Modal zaten açık!');
      return;
    }
    
    this.saveScrollPosition();
    this.preventBodyScroll();
    this.addEscapeKeyListener();
    
    this.isVisible = true;
    this.modalOpened.emit();
    
    console.log('✅ Modal state değiştirildi: isVisible =', this.isVisible);
    
    if (this.useBootstrapJS && this.bootstrapModalInstance) {
      this.bootstrapModalInstance.show();
    }
    
    // Focus management
    if (this.autoFocus) {
      setTimeout(() => {
        this.setInitialFocus();
      }, 150);
    }
    
    // Modal tamamen gösterildikten sonra
    setTimeout(() => {
      this.modalShown.emit();
      console.log('🎉 Modal tamamen açıldı!');
    }, 300);
  }
  
  /**
   * Modal'ı kapat
   */
  closeModal(): void {
    console.log('🔥 Bootstrap Modal kapatılıyor...');
    
    if (!this.isVisible) {
      console.log('⚠️ Modal zaten kapalı!');
      return;
    }
    
    this.isVisible = false;
    this.modalClosed.emit();
    
    this.restoreBodyScroll();
    this.removeEscapeKeyListener();
    this.restoreFocus();
    
    console.log('✅ Modal state değiştirildi: isVisible =', this.isVisible);
    
    if (this.useBootstrapJS && this.bootstrapModalInstance) {
      this.bootstrapModalInstance.hide();
    }
    
    // Modal tamamen gizlendikten sonra
    setTimeout(() => {
      this.modalHidden.emit();
      console.log('🎉 Modal tamamen kapatıldı!');
    }, 300);
  }
  
  /**
   * Modal'ı toggle et
   */
  toggleModal(): void {
    if (this.isVisible) {
      this.closeModal();
    } else {
      this.openModal();
    }
  }
  
  /**
   * Modal'ın görünür olup olmadığını kontrol et
   */
  isModalVisible(): boolean {
    return this.isVisible;
  }
  
  // ============================================
  // EVENT HANDLERS - FIX: Backdrop click düzeltildi
  // ============================================
  
  /**
   * Backdrop click event handler
   */
  onBackdropClick(event: Event): void {
    console.log('🖱️ Backdrop click event:', event.target, event.currentTarget);
    
    // Sadece backdrop'a tıklandığında (modal-dialog'a değil)
    if (event.target === event.currentTarget && this.backdropClose) {
      console.log('✅ Backdrop click - Modal kapatılıyor');
      this.backdropClicked.emit();
      this.closeModal();
    } else {
      console.log('❌ Modal içeriğine tıklandı - Modal kapatılmayacak');
    }
  }
  
  // ============================================
  // PRIVATE METHODS - Aynı kaldı ama log eklendi
  // ============================================
  
  /**
   * Unique modal ID generate et
   */
  private generateModalId(): void {
    if (!this.modalId || this.modalId === 'bootstrapModal') {
      this.modalId = 'modal_' + Math.random().toString(36).substr(2, 9);
    }
    console.log('🆔 Modal ID:', this.modalId);
  }
  
  /**
   * Bootstrap JS modal instance'ı initialize et
   */
  private initializeBootstrapModal(): void {
    if (typeof (window as any).bootstrap !== 'undefined') {
      const modalElement = document.getElementById(this.modalId);
      if (modalElement) {
        this.bootstrapModalInstance = new (window as any).bootstrap.Modal(modalElement, {
          backdrop: this.backdropClose ? true : 'static',
          keyboard: this.escapeClose
        });
        
        // Bootstrap events
        modalElement.addEventListener('shown.bs.modal', () => {
          this.modalShown.emit();
        });
        
        modalElement.addEventListener('hidden.bs.modal', () => {
          this.modalHidden.emit();
        });
        
        console.log('✅ Bootstrap JS Modal initialized');
      } else {
        console.error('❌ Modal element bulunamadı:', this.modalId);
      }
    } else {
      console.warn('⚠️ Bootstrap JS bulunamadı');
    }
  }
  
  /**
   * Modal boyut class'ını getir
   */
  getModalSizeClass(): string {
    switch (this.size) {
      case 'sm': return 'modal-sm';
      case 'lg': return 'modal-lg';
      case 'xl': return 'modal-xl';
      case 'fullscreen': return 'modal-fullscreen';
      default: return ''; // md (default)
    }
  }
  
  /**
   * Body scroll'u engelle
   */
  private preventBodyScroll(): void {
    document.body.classList.add('modal-open');
    document.body.style.overflow = 'hidden';
    document.body.style.paddingRight = this.getScrollbarWidth() + 'px';
  }
  
  /**
   * Body scroll'u restore et
   */
  private restoreBodyScroll(): void {
    document.body.classList.remove('modal-open');
    document.body.style.overflow = '';
    document.body.style.paddingRight = '';
    
    if (this.scrollPosition > 0) {
      window.scrollTo(0, this.scrollPosition);
      this.scrollPosition = 0;
    }
  }
  
  /**
   * Scroll pozisyonunu kaydet
   */
  private saveScrollPosition(): void {
    this.scrollPosition = window.pageYOffset || document.documentElement.scrollTop;
  }
  
  /**
   * Scrollbar genişliğini hesapla
   */
  private getScrollbarWidth(): number {
    const documentWidth = document.documentElement.clientWidth;
    const windowWidth = window.innerWidth;
    return windowWidth - documentWidth;
  }
  
  /**
   * ESC key listener ekle
   */
  private addEscapeKeyListener(): void {
    if (!this.escapeClose) return;
    
    this.escapeKeyListener = (event: Event) => {
      const keyboardEvent = event as KeyboardEvent;
      if (keyboardEvent.key === 'Escape' && this.isVisible) {
        console.log('⌨️ ESC tuşuna basıldı - Modal kapatılıyor');
        this.closeModal();
      }
    };
    
    document.addEventListener('keydown', this.escapeKeyListener);
  }
  
  /**
   * ESC key listener'ı kaldır
   */
  private removeEscapeKeyListener(): void {
    if (this.escapeKeyListener) {
      document.removeEventListener('keydown', this.escapeKeyListener);
      this.escapeKeyListener = null;
    }
  }
  
  /**
   * İlk focus'u ayarla
   */
  private setInitialFocus(): void {
    const modalElement = document.getElementById(this.modalId);
    if (!modalElement) return;
    
    // Mevcut focus edilen elementi kaydet
    this.initialFocusElement = document.activeElement as HTMLElement;
    
    // İlk focusable element'i bul
    const focusableElements = modalElement.querySelectorAll(
      'button, [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    
    const firstFocusable = focusableElements[0] as HTMLElement;
    if (firstFocusable) {
      firstFocusable.focus();
    } else {
      // Hiç focusable element yoksa modal'ın kendisine focus ver
      modalElement.focus();
    }
  }
  
  /**
   * Focus'u geri yükle
   */
  private restoreFocus(): void {
    if (this.initialFocusElement && typeof this.initialFocusElement.focus === 'function') {
      this.initialFocusElement.focus();
      this.initialFocusElement = null;
    }
  }
  
  /**
   * Component cleanup
   */
  private cleanup(): void {
    this.removeEscapeKeyListener();
    
    if (this.isVisible) {
      this.restoreBodyScroll();
    }
    
    if (this.bootstrapModalInstance && typeof this.bootstrapModalInstance.dispose === 'function') {
      this.bootstrapModalInstance.dispose();
    }
  }
}