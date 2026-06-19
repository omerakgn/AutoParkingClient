// contact.component.ts
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmailService } from '../../../services/email.service';
import { ToastrService } from '../../../services/toastr.service';

@Component({
  selector: 'app-contact',
  standalone: false,
  templateUrl: './contact.component.html',
  styleUrls: ['./contact.component.css']
})
export class ContactComponent {

  constructor(
    private emailService: EmailService,
    private toastrService: ToastrService
  ) {}

  form = {
    fullName: '',
    email: '',
    phone: '',
    message: ''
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

    if (!this.form.message.trim())
      this.errors['message'] = true;

    if (Object.keys(this.errors).length > 0) {
      this.toastrService.warning('Lütfen zorunlu alanları doldurun.', 'Eksik Bilgi');
      return false;
    }

    return true;
  }

  async onSubmit() {
    if (!this.validate()) return;

    this.loading = true;

    try {
      await this.emailService.sendContactEmail({
        fullName: this.form.fullName,
        email: this.form.email,
        phone: this.form.phone || undefined,
        message: this.form.message
      });

      this.submitted = true;
      this.toastrService.success('Mesajınız başarıyla iletildi.', 'Gönderildi');
    } catch (err) {
      this.toastrService.error('Mesajınız gönderilemedi, lütfen tekrar deneyin.', 'Hata');
    } finally {
      this.loading = false;
    }
  }

  reset() {
    this.form = { fullName: '', email: '', phone: '', message: '' };
    this.errors = {};
    this.submitted = false;
    this.loading = false;
  }
}