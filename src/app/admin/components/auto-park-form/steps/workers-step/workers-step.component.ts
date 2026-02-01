// steps/workers-step/workers-step.component.ts
import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { FormArray, FormGroup, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-workers-step',
  templateUrl: './workers-step.component.html',
  styleUrls: ['./workers-step.component.css'],
  standalone: false
})
export class WorkersStepComponent implements OnInit, OnDestroy {
  @Input() formArray!: FormArray;
  @Input() isArrayFieldInvalid!: (arrayName: string, index: number, fieldName: string) => boolean;
  @Input() getArrayFieldError!: (arrayName: string, index: number, fieldName: string) => string;

  @Output() addWorker = new EventEmitter<void>();
  @Output() removeWorker = new EventEmitter<number>();
  @Output() fileSelected = new EventEmitter<{event: any, index: number}>();

  private subscriptions: Subscription[] = [];

  ngOnInit(): void {
    this.setupFormListeners();
  }

  ngOnDestroy(): void {
    this.subscriptions.forEach(sub => sub.unsubscribe());
  }

  private setupFormListeners(): void {
    if (this.formArray) {
      const sub = this.formArray.valueChanges.subscribe(() => {
        this.validateWorkers();
      });
      this.subscriptions.push(sub);
    }
  }

  private validateWorkers(): void {
    
  }

  onAddWorker(): void {
    this.addWorker.emit();
  }

  onRemoveWorker(index: number): void {
    if (this.formArray.length > 0) {
      this.removeWorker.emit(index);
    }
  }

// steps/workers-step/workers-step.component.ts

// workers-step.component.ts

onFileSelected(event: any, index: number): void {
  
  
  const file = event.target?.files?.[0];
  
  if (!file) {
    
    return;
  }


  // Validasyonlar
  if (file.size > 5 * 1024 * 1024) {
    alert('Dosya boyutu 5MB\'dan büyük olamaz');
    event.target.value = '';
    return;
  }
  
  const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
  if (!allowedTypes.includes(file.type)) {
    alert('Sadece PDF, JPG, JPEG ve PNG dosyaları yüklenebilir');
    event.target.value = '';
    return;
  }

  // ✅ Dosyayı kaydet
  const workerForm = this.getWorkerFormGroup(index);
  workerForm.patchValue({ 
    documentFile: file 
  });
  

  
  // Parent component'e bildir
  this.fileSelected.emit({ event, index });
}

// ✅ YENİ DOSYA KONTROLÜ - DÜZELTİLMİŞ
hasNewDocument(index: number): boolean {
  const workerForm = this.getWorkerFormGroup(index);
  const file = workerForm.get('documentFile')?.value;
  const hasFile = file instanceof File;

  
  return hasFile;
}

// ✅ MEVCUT BELGEYİ KALDIR
// workers-step.component.ts

removeExistingDocument(index: number): void {

  
  const workerForm = this.getWorkerFormGroup(index);
  

  // Mevcut belgeyi kaldır
  workerForm.patchValue({
    existingDocumentUrl: null
  }, { emitEvent: true });
  
  // ✅ Mevcut belge silindiğinde documentFile ZORUNLU hale getir
  const fileControl = workerForm.get('documentFile');
  fileControl?.setValidators([Validators.required]);
  fileControl?.updateValueAndValidity();
  fileControl?.markAsTouched();

  

}

// workers-step.component.ts

// workers-step.component.ts

clearNewDocument(index: number, fileInput: HTMLInputElement): void {
  
  
  const workerForm = this.getWorkerFormGroup(index);
  const existingDoc = workerForm.get('existingDocumentUrl')?.value;
  

  
  // Dosyayı temizle
  workerForm.patchValue({ 
    documentFile: null 
  }, { emitEvent: true });
  
  fileInput.value = '';
  
  // ✅ Eğer mevcut belge YOKSA, documentFile tekrar required yap
  if (!existingDoc) {
    const fileControl = workerForm.get('documentFile');
    fileControl?.setValidators([Validators.required]);
    fileControl?.updateValueAndValidity();
    fileControl?.markAsTouched();
    
    
  } else {
    // ✅ Mevcut belge VARSA, documentFile optional
    const fileControl = workerForm.get('documentFile');
    fileControl?.clearValidators();
    fileControl?.updateValueAndValidity();
    
    
  }
  

}


 
  getWorkerFormGroup(index: number): FormGroup {
    return this.formArray.at(index) as FormGroup;
  }

  getTotalWorkers(): number {
    return this.formArray.length;
  }

  getValidWorkers(): number {
    return this.formArray.controls.filter(control => control.valid).length;
  }

  isWorkerValid(index: number): boolean {
    const control = this.formArray.at(index);
    return control ? control.valid : false;
  }

  clearAllWorkers(): void {
    while (this.formArray.length > 0) {
      this.onRemoveWorker(0);
    }
  }

  // ✅ MEVCUT BELGE KONTROLLERI
  hasExistingDocument(index: number): boolean {
    const workerForm = this.getWorkerFormGroup(index);
    const docData = workerForm.get('existingDocumentUrl')?.value;
    
    return !!(docData && (docData.downloadUrl || docData.DownloadUrl));
  }

  getExistingDocumentName(index: number): string {
    const workerForm = this.getWorkerFormGroup(index);
    const docData = workerForm.get('existingDocumentUrl')?.value;
    
    if (!docData) return 'Belge';
    
    return docData.originalFileName || 
           docData.OriginalFileName || 
           docData.fileName || 
           docData.FileName || 
           'Mevcut Belge';
  }

  getExistingDocumentUrl(index: number): string {
    const workerForm = this.getWorkerFormGroup(index);
    const docData = workerForm.get('existingDocumentUrl')?.value;
    
    if (!docData) return '#';
    
    return docData.downloadUrl || docData.DownloadUrl || '#';
  }


  getNewDocumentName(index: number): string {
    const workerForm = this.getWorkerFormGroup(index);
    const file = workerForm.get('documentFile')?.value;
    return file instanceof File ? file.name : '';
  }
}