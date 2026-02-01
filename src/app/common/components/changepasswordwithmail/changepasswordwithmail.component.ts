import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserService } from '../../../services/user.service';
import { ToastrService } from '../../../services/toastr.service';
import { Router } from '@angular/router';
import { FirebaseService } from '../../../services/firebase.service';

@Component({
  selector: 'app-changepasswordwithmail',
  standalone: false,
  templateUrl: './changepasswordwithmail.component.html',
  styleUrl: './changepasswordwithmail.component.css'
})
export class ChangePasswordWithMailComponent implements OnInit{
  passwordForm: FormGroup;
  isLoading = false;
  message = '';
  messageType: 'success' | 'error' | '' = '';

  constructor(
    private fb: FormBuilder,
    private firebaseService: FirebaseService
  ) {
    this.passwordForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]]
    });
  }

  ngOnInit(): void {}

  get f() {
    return this.passwordForm.controls;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.passwordForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  async onSubmit(): Promise<void> {
    if (this.passwordForm.invalid) {
      this.markFormGroupTouched();
      return;
    }

    this.isLoading = true;
    this.message = '';
    this.messageType = '';

    try {
      const email = this.passwordForm.value.email;
      await this.firebaseService.sendPasswordResetEmail(email);
      
      this.message = 'Şifre sıfırlama e-postası başarıyla gönderildi! Lütfen e-posta kutunuzu kontrol edin(Spam mesajlarınızı da kontrol ediniz).';
      this.messageType = 'success';
      this.passwordForm.reset();
      
    } catch (error: any) {
      this.handleError(error);
    } finally {
      this.isLoading = false;
    }
  }

  private handleError(error: any): void {
    this.messageType = 'error';
    
    switch (error.code) {
      case 'auth/user-not-found':
        this.message = 'Bu e-posta adresi ile kayıtlı kullanıcı bulunamadı.';
        break;
      case 'auth/invalid-email':
        this.message = 'Geçersiz e-posta formatı.';
        break;
      case 'auth/too-many-requests':
        this.message = 'Çok fazla istek gönderildi. Lütfen daha sonra tekrar deneyin.';
        break;
      default:
        this.message = 'Bir hata oluştu. Lütfen tekrar deneyin.';
        console.error('Password reset error:', error);
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.passwordForm.controls).forEach(key => {
      const control = this.passwordForm.get(key);
      if (control) {
        control.markAsTouched();
      }
    });
  }
}

