// user-profile.component.ts
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserService } from '../../../services/user.service';
import { ToastrService } from '../../../services/toastr.service';
import { User } from '../../../models/user.model';
import { AngularFireAuth } from '@angular/fire/compat/auth';

@Component({
  selector: 'app-user-profile',
  templateUrl: './user-profile.component.html',
  styleUrls: ['./user-profile.component.css'],
  standalone: false
})
export class UserProfileComponent implements OnInit {
  profileForm!: FormGroup;
  passwordForm!: FormGroup;
  currentUser: User | null = null;
  currentUserId: string | null = null;
  firebaseToken: string | null = null;
  isLoading = false;
  isEditMode = false;
  showPasswordSection = false;
  showNewPassword = false;
  showConfirmPassword = false;

  constructor(
    private fb: FormBuilder,
    private userService: UserService,
    private toastrService: ToastrService,
    private afAuth: AngularFireAuth
  ) {}

  async ngOnInit(): Promise<void> {
    this.initializeForms();
    await this.loadCurrentUser();
  }

  initializeForms(): void {
    this.profileForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(2)]],
      surname: [''],
      businessName: [''],
      phoneNumber: ['', [Validators.pattern(/^[0-9]{10}$/)]],
      email: [{ value: '', disabled: true }]
    });

    this.passwordForm = this.fb.group({
      newPassword: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(group: FormGroup): { [key: string]: boolean } | null {
    const newPassword = group.get('newPassword')?.value;
    const confirmPassword = group.get('confirmPassword')?.value;
    return newPassword === confirmPassword ? null : { passwordMismatch: true };
  }

  async loadCurrentUser(): Promise<void> {
    this.isLoading = true;
    
    try {
      const user = await this.afAuth.currentUser;
      if (!user) {
        this.isLoading = false;
        this.toastrService.error('Kullanıcı oturumu bulunamadı', 'Hata');
        return;
      }

      this.currentUserId = user.uid;
      this.firebaseToken = await user.getIdToken();

      this.userService.getUser(this.currentUserId).subscribe({
        next: (user) => {
          this.currentUser = user;
          this.profileForm.patchValue({
            name: user.name,
            surname: user.surname || '',
            businessName: user.businessName || '',
            phoneNumber: user.phoneNumber || '',
            email: user.email
          });
          this.isLoading = false;
        },
        error: (error) => {
          console.error('User load error:', error);
          this.toastrService.error('Kullanıcı bilgileri yüklenemedi', 'Hata');
          this.isLoading = false;
        }
      });
    } catch (error) {
      console.error('Error getting current user:', error);
      this.isLoading = false;
      this.toastrService.error('Kullanıcı bilgileri alınamadı', 'Hata');
    }
  }

  enableEditMode(): void {
    this.isEditMode = true;
  }

  cancelEdit(): void {
    this.isEditMode = false;
    if (this.currentUser) {
      this.profileForm.patchValue({
        name: this.currentUser.name,
        surname: this.currentUser.surname || '',
        businessName: this.currentUser.businessName || '',
        phoneNumber: this.currentUser.phoneNumber || ''
      });
    }
  }

  async onSubmitProfile(): Promise<void> {
    if (this.profileForm.valid && this.currentUserId) {
      this.isLoading = true;
      
      const updatedUser: User = {
        ...this.currentUser!,
        name: this.profileForm.get('name')?.value,
        surname: this.profileForm.get('surname')?.value,
        businessName: this.profileForm.get('businessName')?.value,
        phoneNumber: this.profileForm.get('phoneNumber')?.value
      };

      this.userService.updateUser(this.currentUserId, updatedUser).subscribe({
        next: (response: any) => {
          if (this.currentUser) {
            this.currentUser.name = updatedUser.name;
            this.currentUser.surname = updatedUser.surname;
            this.currentUser.businessName = updatedUser.businessName;
            this.currentUser.phoneNumber = updatedUser.phoneNumber;
          }
          this.isEditMode = false;
          this.isLoading = false;
          this.toastrService.success('Profil bilgileriniz güncellendi', 'Başarılı');
        },
        error: (error) => {
          console.error('Profile update error:', error);
          this.isLoading = false;
          this.toastrService.error('Profil güncellenirken hata oluştu', 'Hata');
        }
      });
    }
  }

  togglePasswordSection(): void {
    this.showPasswordSection = !this.showPasswordSection;
    if (!this.showPasswordSection) {
      this.passwordForm.reset();
    }
  }

  async onSubmitPassword(): Promise<void> {
    if (this.passwordForm.valid && this.currentUser?.email) {
      this.isLoading = true;
      const newPassword = this.passwordForm.get('newPassword')?.value;

      this.userService.changePassword(this.currentUser.email, newPassword).subscribe({
        next: (response: any) => {
          this.isLoading = false;
          this.passwordForm.reset();
          this.showPasswordSection = false;
          this.toastrService.success(response.Message || 'Şifreniz başarıyla değiştirildi', 'Başarılı');
        },
        error: (error) => {
          console.error('Password change error:', error);
          this.isLoading = false;
          const errorMessage = error?.error?.error || 'Şifre değiştirirken hata oluştu';
          this.toastrService.error(errorMessage, 'Hata');
        }
      });
    }
  }

  togglePasswordVisibility(field: string): void {
    switch (field) {
      case 'new':
        this.showNewPassword = !this.showNewPassword;
        break;
      case 'confirm':
        this.showConfirmPassword = !this.showConfirmPassword;
        break;
    }
  }

  get formErrors(): any {
    return {
      name: this.profileForm.get('name')?.hasError('required') 
        ? 'İsim gereklidir' 
        : this.profileForm.get('name')?.hasError('minlength') 
        ? 'İsim en az 2 karakter olmalıdır' 
        : '',
      phoneNumber: this.profileForm.get('phoneNumber')?.hasError('pattern') 
        ? 'Geçerli bir telefon numarası giriniz (10 haneli)' 
        : ''
    };
  }

  get passwordErrors(): any {
    return {
      newPassword: this.passwordForm.get('newPassword')?.hasError('required') 
        ? 'Yeni şifre gereklidir' 
        : this.passwordForm.get('newPassword')?.hasError('minlength') 
        ? 'Şifre en az 6 karakter olmalıdır' 
        : '',
      confirmPassword: this.passwordForm.hasError('passwordMismatch') 
        ? 'Şifreler eşleşmiyor' 
        : ''
    };
  }
}