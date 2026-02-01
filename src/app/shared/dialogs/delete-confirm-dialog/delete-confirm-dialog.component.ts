// delete-confirm-dialog.component.ts
import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

export interface DeleteConfirmDialogData {
  title?: string;
  message?: string;
  itemName?: string;
  itemType?: string;
  warningMessage?: string;
  confirmText?: string;
  cancelText?: string;
  isDangerous?: boolean;
}

@Component({
  selector: 'app-delete-confirm-dialog',
  standalone: false,
  templateUrl: './delete-confirm-dialog.component.html',
  styleUrl: './delete-confirm-dialog.component.css'
})
export class DeleteConfirmDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<DeleteConfirmDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: DeleteConfirmDialogData
  ) {
    // Varsayılan değerler
    this.data.title = this.data.title || 'Silme Onayı';
    this.data.confirmText = this.data.confirmText || 'Sil';
    this.data.cancelText = this.data.cancelText || 'İptal';
    this.data.isDangerous = this.data.isDangerous !== false;
  }

  onConfirm(): void {
    this.dialogRef.close(true);
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }
}