
import { Injectable } from '@angular/core';
import { initializeApp } from 'firebase/app';
import { getAuth, sendPasswordResetEmail } from 'firebase/auth';

@Injectable({
  providedIn: 'root'
})
export class FirebaseService {
  private app;
  private auth;

  constructor() {
    // Firebase configuration
    const firebaseConfig = {
    apiKey: "AIzaSyBZl_5cLtvID8EXH34W8pOG-B4uMPM6ppo",
    authDomain: "beeparkapp-no11.firebaseapp.com",
    projectId: "beeparkapp-no11",
    storageBucket: "beeparkapp-no11.firebasestorage.app",
    messagingSenderId: "796648707620",
    appId: "1:796648707620:web:7b0fdbe5632863d206aab1"
  };

    // Initialize Firebase
    this.app = initializeApp(firebaseConfig);
    this.auth = getAuth(this.app);
  }

  /**
   * Şifre sıfırlama e-postası gönder
   * @param email Kullanıcının e-posta adresi
   */
  async sendPasswordResetEmail(email: string): Promise<void> {
    try {
      await sendPasswordResetEmail(this.auth, email);
    } catch (error) {
      throw error;
    }
  }
}