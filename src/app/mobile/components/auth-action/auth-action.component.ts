import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AbstractControl, FormBuilder, FormGroup, ValidationErrors, Validators } from '@angular/forms';
import { AngularFireAuth } from '@angular/fire/compat/auth';

type PageState = 'loading' | 'success' | 'error' | 'resetForm';
type AuthMode = 'verifyEmail' | 'resetPassword' | 'verifyAndChangeEmail' | '';

@Component({
  selector: 'app-auth-action',
  templateUrl: './auth-action.component.html',
  styleUrls: ['./auth-action.component.css'],
  standalone: false
})
export class AuthActionComponent implements OnInit {

  state: PageState = 'loading';
  mode: AuthMode = '';
  oobCode: string = '';
  errorMessage: string = '';
  successMessage: string = '';
  resetEmail: string = '';
  isSubmitting: boolean = false;
  showPassword: boolean = false;
  showConfirmPassword: boolean = false;

  passwordForm: FormGroup;

  constructor(
    private route: ActivatedRoute,
    private afAuth: AngularFireAuth,
    private fb: FormBuilder
  ) {
    this.passwordForm = this.fb.group(
      {
        password: ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', Validators.required]
      },
      { validators: this.passwordMatchValidator }
    );
  }

  ngOnInit(): void {
    this.route.queryParams.subscribe(params => {
      this.mode = (params['mode'] as AuthMode) || '';
      this.oobCode = params['oobCode'] || '';

      if (!this.oobCode || !this.mode) {
        this.setError('Geçersiz veya eksik bağlantı. Lütfen e-postanızdaki bağlantıya tıklayın.');
        return;
      }

      this.handleAction();
    });
  }

  private async handleAction(): Promise<void> {
    switch (this.mode) {
      case 'verifyEmail':
        await this.handleVerifyEmail();
        break;
      case 'resetPassword':
        await this.handleInitResetPassword();
        break;
      case 'verifyAndChangeEmail':
        await this.handleChangeEmail();
        break;
      default:
        this.setError('Bilinmeyen işlem türü. Lütfen destek ekibiyle iletişime geçin.');
    }
  }

  private async handleVerifyEmail(): Promise<void> {
    try {
      await this.afAuth.applyActionCode(this.oobCode);
      this.successMessage = 'E-posta adresiniz başarıyla doğrulandı. Artık BeePark uygulamasını kullanabilirsiniz.';
      this.state = 'success';
    } catch (error: any) {
      this.setError(this.getErrorMessage(error?.code));
    }
  }

  private async handleInitResetPassword(): Promise<void> {
    try {
      this.resetEmail = await this.afAuth.verifyPasswordResetCode(this.oobCode);
      this.state = 'resetForm';
    } catch (error: any) {
      this.setError(this.getErrorMessage(error?.code));
    }
  }

  private async handleChangeEmail(): Promise<void> {
    try {
      await this.afAuth.applyActionCode(this.oobCode);
      this.successMessage = 'E-posta adresiniz başarıyla güncellendi. Bundan sonra yeni adresinizle giriş yapabilirsiniz.';
      this.state = 'success';
    } catch (error: any) {
      this.setError(this.getErrorMessage(error?.code));
    }
  }

  async submitNewPassword(): Promise<void> {
    if (this.passwordForm.invalid) {
      this.passwordForm.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    try {
      const newPassword = this.passwordForm.get('password')?.value;
      await this.afAuth.confirmPasswordReset(this.oobCode, newPassword);
      this.successMessage = 'Şifreniz başarıyla güncellendi. Uygulamaya yeni şifrenizle giriş yapabilirsiniz.';
      this.state = 'success';
    } catch (error: any) {
      this.setError(this.getErrorMessage(error?.code));
    } finally {
      this.isSubmitting = false;
    }
  }

  // ─── Getters ────────────────────────────────────────────────────────────────

  get passwordControl() { return this.passwordForm.get('password'); }
  get confirmPasswordControl() { return this.passwordForm.get('confirmPassword'); }

  get pageTitle(): string {
    const titles: Record<AuthMode, string> = {
      verifyEmail:          'E-posta Doğrulama',
      resetPassword:        'Şifre Sıfırlama',
      verifyAndChangeEmail: 'E-posta Değiştirme',
      '':                   'Hesap İşlemi'
    };
    return titles[this.mode];
  }

  get passwordTooShort(): boolean {
    return !!(this.passwordControl?.errors?.['minlength'] && this.passwordControl?.touched);
  }

  get passwordRequired(): boolean {
    return !!(this.passwordControl?.errors?.['required'] && this.passwordControl?.touched);
  }

  get confirmRequired(): boolean {
    return !!(this.confirmPasswordControl?.errors?.['required'] && this.confirmPasswordControl?.touched);
  }

  get passwordsMismatch(): boolean {
    return !!(
      this.passwordForm.errors?.['passwordMismatch'] &&
      this.confirmPasswordControl?.touched
    );
  }

  // ─── Helpers ────────────────────────────────────────────────────────────────

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPasswordVisibility(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  private setError(message: string): void {
    this.errorMessage = message;
    this.state = 'error';
  }

  private passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const password = control.get('password')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;
    return password === confirmPassword ? null : { passwordMismatch: true };
  }

  private getErrorMessage(code: string): string {
    const messages: Record<string, string> = {
      'auth/expired-action-code':       'Bu bağlantının süresi dolmuş. Lütfen yeni bir işlem başlatın.',
      'auth/invalid-action-code':       'Bu bağlantı geçersiz ya da daha önce kullanılmış.',
      'auth/invalid-oob-code':          'Doğrulama kodu geçersiz. Lütfen yeni bir bağlantı talep edin.',
      'auth/user-disabled':             'Bu hesap devre dışı bırakılmış. Destek ekibiyle iletişime geçin.',
      'auth/user-not-found':            'Bu e-posta adresine ait hesap bulunamadı.',
      'auth/weak-password':             'Şifreniz çok zayıf. En az 6 karakter kullanmanız gerekiyor.',
      'auth/network-request-failed':    'İnternet bağlantınızı kontrol edip tekrar deneyin.',
      'auth/too-many-requests':         'Çok fazla deneme yapıldı. Lütfen bir süre bekleyip tekrar deneyin.',
      'auth/requires-recent-login':     'Bu işlem için yeniden giriş yapmanız gerekiyor.',
    };
    return messages[code] ?? 'Beklenmeyen bir hata oluştu. Lütfen tekrar deneyin.';
  }

  get currentYear(): number {
  return new Date().getFullYear();
}
}