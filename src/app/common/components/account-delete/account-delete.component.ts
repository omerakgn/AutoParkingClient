import { Component } from '@angular/core';
import { EmailService } from '../../../services/email.service';
import { ToastrService } from '../../../services/toastr.service';

@Component({
  selector: 'app-account-delete',
  standalone: false,
  templateUrl: './account-delete.component.html',
  styleUrl: './account-delete.component.css'
})
export class AccountDeleteComponent {

  constructor(
    private emailService: EmailService,
    private toastrService: ToastrService
  ) {}

  form = {
    fullName: '',
    email: '',
    reason: '',
    confirmed: false
  };

  errors: Record<string, boolean> = {};
  loading = false;
  submitted = false;

  validate(): boolean {
    this.errors = {};

    if (!this.form.fullName.trim())
      this.errors['fullName'] = true;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!this.form.email.trim() || !emailRegex.test(this.form.email))
      this.errors['email'] = true;

    if (!this.form.confirmed)
      this.errors['confirmed'] = true;

    if (Object.keys(this.errors).length > 0) {
      this.toastrService.warning('Lütfen tüm zorunlu alanları doldurun ve onay kutusunu işaretleyin.', 'Eksik Bilgi');
      return false;
    }

    return true;
  }

  async onSubmit() {
    if (!this.validate()) return;

    this.loading = true;

    try {
      await this.emailService.sendDeleteRequestEmail({
        fullName: this.form.fullName,
        email: this.form.email,
        reason: this.form.reason || undefined
      });

      this.submitted = true;
      this.toastrService.success('Hesap silme talebiniz alındı.', 'Talep Gönderildi');
    } catch (err) {
      this.toastrService.error('Talebiniz gönderilemedi, lütfen tekrar deneyin.', 'Hata');
    } finally {
      this.loading = false;
    }
  }
}