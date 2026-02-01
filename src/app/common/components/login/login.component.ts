// login.component.ts
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { UserService } from '../../../services/user.service';
import { UserAuthService } from '../../../services/user-auth.service';
import { NgxSpinnerService } from 'ngx-spinner';
import { ToastrService } from '../../../services/toastr.service';
import { AuthService } from '../../../services/auth.service';

@Component({
  selector: 'app-login',
  standalone: false,
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {
  loginForm: FormGroup;
  submitted = false;
  isLoading = false;
  
  constructor(
    private formBuilder: FormBuilder,
    private userAuthService: UserAuthService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private spinner: NgxSpinnerService,
    private toastrService: ToastrService,
    private authService: AuthService

  ) {
    this.loginForm = this.formBuilder.group({
      // ✅ Email validasyonu eklendi
      email: ['', [
        Validators.required,
        Validators.email,
        Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/)
      ]],
      // ✅ Şifre validasyonu güçlendirildi
      password: ['', [
        Validators.required,
        Validators.minLength(6)
      ]]
    });
  }

  get f() { return this.loginForm.controls; }

  // ✅ Email hatalarını kontrol eden helper metod
  get emailErrors() {
    const emailControl = this.f['email'];
    if (emailControl.errors && (emailControl.dirty || emailControl.touched || this.submitted)) {
      if (emailControl.errors['required']) {
        return 'E-posta adresi zorunludur!';
      }
      if (emailControl.errors['email'] || emailControl.errors['pattern']) {
        return 'Geçerli bir e-posta adresi giriniz!';
      }
    }
    return null;
  }

  // ✅ Şifre hatalarını kontrol eden helper metod
  get passwordErrors() {
    const passwordControl = this.f['password'];
    if (passwordControl.errors && (passwordControl.dirty || passwordControl.touched || this.submitted)) {
      if (passwordControl.errors['required']) {
        return 'Şifre zorunludur!';
      }
      if (passwordControl.errors['minlength']) {
        return 'Şifre en az 6 karakter olmalıdır!';
      }
    }
    return null;
  }

  async onSubmit() {
    this.submitted = true;
    this.isLoading = true;
    this.spinner.show();
    
    if (this.loginForm.invalid) {
      this.isLoading = false;
      this.spinner.hide();
      
      // ✅ Hangi alanın hatalı olduğunu belirle
      let errorMessage = "Lütfen formu doğru şekilde doldurun:";
      const errors: string[] = [];
      
      if (this.f['email'].errors) {
        errors.push("• " + this.emailErrors);
      }
      if (this.f['password'].errors) {
        errors.push("• " + this.passwordErrors);
      }
      
      this.toastrService.error(errors.join('\n'), "Form Hatası");
      return;
    }

    try {
      const result = await this.userAuthService.login(
        this.loginForm.value.email, 
        this.loginForm.value.password
      );

      if (result.data?.role) {
          this.authService.setRole(result.data?.role);
         
        }

      if (result.success) {
        if (result.data?.isFirstLogin) {
          this.toastrService.success(
            "İlk giriş tespit edildi. Şifrenizi değiştirmeniz gerekmektedir.", 
            "Bilgilendirme"
          );
          
        } else {
          this.toastrService.success(
            "Giriş başarıyla tamamlandı", 
            "Başarılı"
          );
        }
          //  setTimeout(() => {
          //   window.location.reload(); // Son çare
          // }, 500);
        
      } else {
        this.toastrService.error(
          result.message, 
          "Giriş Başarısız"        
        );
      }

    } catch (error: any) {
      console.error("Beklenmeyen hata:", error);
      this.toastrService.error(
        "Sunucuya bağlanırken bir hata oluştu", 
        "Bağlantı Hatası"
      );
    } finally { 
      this.isLoading = false;
      this.spinner.hide();
    }
  }

  goToForgotPassword() {
    this.router.navigate(['/changepasswordwithmail']);
  }
}