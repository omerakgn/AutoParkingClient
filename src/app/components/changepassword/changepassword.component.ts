import { Component, OnDestroy, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../../services/user.service';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-changepassword',
  standalone: false,
  templateUrl: './changepassword.component.html',
  styleUrl: './changepassword.component.css'
})
export class ChangepasswordComponent implements OnInit, OnDestroy {
  passwordForm: FormGroup;
  email: string = '';
  isLoading: boolean = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private _userService: UserService,
    private router: Router,
    private _authService: AuthService
  ) {
    this.passwordForm = this.fb.group({
      password: ['', [
        Validators.required, 
        Validators.minLength(8),
        this.passwordValidator
      ]],
      confirmPassword: ['', [Validators.required]]
    }, { validators: this.passwordMatchValidator });
  }

  ngOnInit(): void {
    // Route parametresinden email adresini al
    this.route.params.subscribe(params => {
      this.email = params['email'] || '';
    });

    // Query parametresinden de email alabilirsiniz
    this.route.queryParams.subscribe(queryParams => {
      if (queryParams['email']) {
        this.email = queryParams['email'];
      }
    });
    
    if (this.email) {
      localStorage.setItem('userEmail', this.email);
    }
  }

  private passwordValidator(control: any) {
  const value = control.value;
  if (!value) return null;
  
  // Türkçe karakterleri de dahil eden regex desenleri
  const hasUpperCase = /[A-ZÇĞIİÖŞÜ]/.test(value);
  const hasLowerCase = /[a-zçğıiöşü]/.test(value);
  const hasNumeric = /[0-9]/.test(value);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(value);
  
  const errors: any = {};
  
  if (!hasUpperCase) {
    errors.missingUpperCase = true;
  }
  if (!hasLowerCase) {
    errors.missingLowerCase = true;
  }
  if (!hasNumeric) {
    errors.missingNumeric = true;
  }
  if (!hasSpecialChar) {
    errors.missingSpecialChar = true;
  }
  
  if (Object.keys(errors).length > 0) {
    return errors;
  }
  
  return null;
}

  // Şifre eşleştirme validator'u
  passwordMatchValidator(control: AbstractControl): { [key: string]: boolean } | null {
    const password = control.get('password');
    const confirmPassword = control.get('confirmPassword');
    
    if (!password || !confirmPassword) {
      return null;
    }
    
    if (password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }
    
    return null;
  }

  // Alan geçerlilik kontrolü
  isFieldInvalid(fieldName: string): boolean {
    const field = this.passwordForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  // Form gönderme
  onSubmit(): void {
    if (this.passwordForm.valid) {
      this.isLoading = true; 
      
      const formData = {
        email: this.email,
        password: this.passwordForm.get('password')?.value,
        
      };

      
      console.log('Form Data:', formData);
      this._userService.changePassword(formData.email,formData.password).subscribe();
        setTimeout(() => {
      this.isLoading = false;
      console.log('Şifre başarıyla değiştirildi!');
      this._authService.removeToken();
      this.disableBackButton();
      this.router.navigate(['/login'], { replaceUrl: true });
    }, 2000);
      
    } else {
      // Form geçersizse tüm alanları işaretle
      Object.keys(this.passwordForm.controls).forEach(key => {
        const control = this.passwordForm.get(key);
        control?.markAsTouched();
      });
    }
  }
  ngOnDestroy(): void {
  window.removeEventListener('popstate', this.preventBackNavigation.bind(this));
}

  private disableBackButton(): void {
  // Mevcut sayfayı history'ye ekle
  history.pushState(null, '', location.href);
  
  // Geri dönme olayını dinle
  window.addEventListener('popstate', () => {
    history.pushState(null, '', location.href);
  });
  
  // Klavye kısayollarını da engelle
  document.addEventListener('keydown', (e) => {
    if (e.altKey && e.key === 'ArrowLeft') {
      e.preventDefault();
    }
  });
}

  
  private preventBackNavigation(event: PopStateEvent): void {
    history.pushState(null, '', location.href);
   
  }
  
 

}