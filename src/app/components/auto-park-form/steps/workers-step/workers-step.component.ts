// steps/workers-step/workers-step.component.ts
import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { FormArray, FormGroup } from '@angular/forms';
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
    // FormArray değişikliklerini dinle
    if (this.formArray) {
      const sub = this.formArray.valueChanges.subscribe(() => {
        this.validateWorkers();
      });
      this.subscriptions.push(sub);
    }
  }

  private validateWorkers(): void {
    // Workers validation'ı
    console.log('Validating workers...', this.formArray.length);
  }

  onAddWorker(): void {
    this.addWorker.emit();
  }

  onRemoveWorker(index: number): void {
    if (this.formArray.length > 0) {
      this.removeWorker.emit(index);
    }
  }

  onFileSelected(event: any, index: number): void {
    this.fileSelected.emit({ event, index });
  }

  // Type-safe FormGroup getter
  getWorkerFormGroup(index: number): FormGroup {
    return this.formArray.at(index) as FormGroup;
  }

  // Helper metodlar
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

  // Clear all workers
  clearAllWorkers(): void {
    while (this.formArray.length > 0) {
      this.onRemoveWorker(0);
    }
  }
    // workers-step.component.ts
  hasExistingDocument(index: number): boolean {
    const workerForm = this.getWorkerFormGroup(index);
    
    return !!(workerForm.get('existingDocumentUrl'));
  }
  getExistingDocument(index:number) {
  const workerForm = this.getWorkerFormGroup(index);
  const docData = workerForm.get('existingDocumentUrl')?.value;
  return docData?.File
  this.onFileSelected = docData;
  }

  getExistingDocumentName(index: number): string {
  const workerForm = this.getWorkerFormGroup(index);
  const docData = workerForm.get('existingDocumentUrl')?.value;
  return docData?.originalFileName || docData?.fileName || 'Mevcut Belge';
  }

  getExistingDocumentUrl(index: number): string {
    const workerForm = this.getWorkerFormGroup(index);
    const docData = workerForm.get('existingDocumentUrl')?.value;
    return docData?.downloadUrl || ''; 
  }
 

  hasNewDocument(index: number): boolean {
    const workerForm = this.getWorkerFormGroup(index);
    return !!(workerForm.get('documentFile')?.value);
  }
}