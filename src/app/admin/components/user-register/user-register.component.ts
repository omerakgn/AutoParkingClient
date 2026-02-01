import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserRegistration } from '../../../models/user-registration';
import { registrationFiles } from '../../../models/registrationfiles';
import { UserService } from '../../../services/user.service';
import { Router } from '@angular/router';
import { NgxSpinnerService } from 'ngx-spinner';

@Component({
  selector: 'app-user-register',
  standalone: false,
  templateUrl: './user-register.component.html',
  styleUrl: './user-register.component.css'
})
export class UserRegisterComponent implements OnInit {
  
  userForm!: FormGroup;
  files: registrationFiles = {
    identityDocument: null,
    commercialLicense: null,
  };
  isSubmitting = false;
  showSuccessMessage = false;
  
  // Yeni propertyler
  successMessage = '';
  isUserExisted = false;
  
  errors: { [key: string]: string } = {};

  constructor(private formBuilder: FormBuilder, private userService: UserService,private router: Router,private spinner: NgxSpinnerService) {}

  ngOnInit(): void {
    this.initializeForm();
  }

  private initializeForm(): void {
    this.userForm = this.formBuilder.group({
      businessName: ['', [Validators.required, Validators.minLength(2)]],
      name: ['', [Validators.required, Validators.minLength(2)]],
      surname: ['', [Validators.required, Validators.minLength(2)]],
      phonenumber: ['', [Validators.required, Validators.pattern(/^[0-9]{10}$/)]],
      email: ['', [Validators.required, Validators.email]],
    });
  }

  // File upload handler
  onFileChange(event: Event, fieldName: string): void {
    const target = event.target as HTMLInputElement;
    const file = target.files?.[0] || null;

    if (file) {
      // File type validation
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
      if (!allowedTypes.includes(file.type)) {
        this.setError(fieldName, 'Sadece JPG, PNG veya PDF dosyaları kabul edilir');
        target.value = '';
        return;
      }

      // File size validation (5MB)
      if (file.size > 5 * 1024 * 1024) {
        this.setError(fieldName, 'Dosya boyutu 5MB\'dan küçük olmalıdır');
        target.value = '';
        return;
      }

      // Update files object
      if (fieldName in this.files) {
        (this.files as any)[fieldName] = file;
      }

      // Clear error
      this.clearError(fieldName);
    }
  }

  // Get field error message
  getFieldError(fieldName: string): string {
    const field = this.userForm.get(fieldName);
    
    if (field && field.invalid && (field.dirty || field.touched)) {
      if (field.errors?.['required']) {
        return this.getRequiredMessage(fieldName);
      }
      if (field.errors?.['minlength']) {
        return `${this.getFieldDisplayName(fieldName)} en az ${field.errors['minlength'].requiredLength} karakter olmalıdır`;
      }
      if (field.errors?.['pattern']) {
        return 'Geçerli bir telefon numarası giriniz (10 haneli)';
      }
      if (field.errors?.['email']) {
        return 'Geçerli bir e-posta adresi giriniz';
      }
    }

    return this.errors[fieldName] || '';
  }

  private getRequiredMessage(fieldName: string): string {
    const messages: { [key: string]: string } = {
      'businessName': 'Şirket ismi gereklidir',
      'name': 'Ad gereklidir',
      'surname': 'Soyad gereklidir',
      'phonenumber': 'Telefon numarası gereklidir',
      'email': 'E-posta adresi gereklidir',
    };
    return messages[fieldName] || 'Bu alan gereklidir';
  }

  private getFieldDisplayName(fieldName: string): string {
    const names: { [key: string]: string } = {
      'businessName': 'Şirket ismi',
      'name': 'Ad',
      'surname': 'Soyad',
      'phonenumber': 'Telefon numarası',
      'email': 'E-posta',
    };
    return names[fieldName] || fieldName;
  }

  // Check if field has error
  hasFieldError(fieldName: string): boolean {
    const field = this.userForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched)) || 
           !!this.errors[fieldName];
  }

  // Set custom error
  private setError(fieldName: string, message: string): void {
    this.errors[fieldName] = message;
  }

  // Clear custom error
  private clearError(fieldName: string): void {
    delete this.errors[fieldName];
  }

  // Submit form
  async onSubmit() {
    if (this.userForm.valid && this.files.identityDocument && this.files.commercialLicense) {
      this.isSubmitting = true;
      
      this.spinner.show();

      const formData = new FormData();
      formData.append('businessName', this.userForm.get('businessName')?.value);
      formData.append('name', this.userForm.get('name')?.value);
      formData.append('surname', this.userForm.get('surname')?.value);
      formData.append('phonenumber', this.userForm.get('phonenumber')?.value);
      formData.append('email', this.userForm.get('email')?.value);

      if (this.files.identityDocument) {
        formData.append('identityDocument', this.files.identityDocument);
      }

      if (this.files.commercialLicense) {
        formData.append('commercialLicense', this.files.commercialLicense);
      }

      // API call
      setTimeout(async () => {
        try {
          const response = await this.userService.createUser(formData);
          
          if (response) {
            // Backend'den gelen mesaj ve isExisted durumunu set et
            this.successMessage = response.message || 'İşlem başarılı';
            this.isUserExisted = response.isExisted || false;
            this.showSuccessMessage = true;
          }
        } catch (error: any) {
          // Hata durumunda mesaj göster
          if (error.status === 409 && error.error && error.error.message) {
            this.setError('general', error.error.message);
          } else {
            this.setError('general', 'Bilinmeyen bir hata oluştu');
          }
        }finally {
          // Spinner'ı durdur
          this.spinner.hide();
          this.isSubmitting = false;
        }
        
        this.isSubmitting = false;
      }, 1500);

    } else {
      // Mark all fields as touched to show validation errors
      this.markFormGroupTouched();
      
      // Check file validation
      if (!this.files.identityDocument) {
        this.setError('identityDocument', 'Kimlik fotokopisi gereklidir');
      }
      if (!this.files.commercialLicense) {
        this.setError('commercialLicense', 'Ticari Ruhsat Belgesi gereklidir');
      }
    }
  }
  
  // Mark all form fields as touched
  private markFormGroupTouched(): void {
    Object.keys(this.userForm.controls).forEach(key => {
      const control = this.userForm.get(key);
      control?.markAsTouched();
    });
  }

  // Reset form
  resetForm(): void {
    this.userForm.reset();
    this.files = {
      identityDocument: null,
      commercialLicense: null
    };
    this.errors = {};
    this.showSuccessMessage = false;
    this.isSubmitting = false;
    this.successMessage = '';
    this.isUserExisted = false;
  }

  
 
  homePage():void{
    this.router.navigate(['']);
  }

  // Get uploaded files
  getFiles(): registrationFiles {
    return { ...this.files };
  }
}