import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private darkMode = new BehaviorSubject(false);
  public darkMode$ = this.darkMode.asObservable();

  constructor() {
    this.initializeTheme();
  }

  private initializeTheme() {
    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    if (savedTheme === 'dark') {
      this.applyTheme(true);
    } else if (savedTheme === 'light') {
      this.applyTheme(false);
    } else {
      // Sistem teması kullan
      this.applyTheme(systemPrefersDark);
    }

    // Sistem teması değişimini dinle
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
      const saved = localStorage.getItem('theme');
      if (!saved) { // Sadece manuel tercih yoksa sistem temasını takip et
        this.applyTheme(e.matches);
      }
    });
  }

  private applyTheme(isDark: boolean) {
    this.darkMode.next(isDark);
    
    // Tüm tema sınıflarını temizle
    document.documentElement.classList.remove('dark-theme', 'light-theme');
    
    // Manuel tema sınıfı ekle - bu sistem temasını ezer
    if (isDark) {
      document.documentElement.classList.add('dark-theme');
    } else {
      document.documentElement.classList.add('light-theme');
    }
  }

  setDarkMode(isDark: boolean, saveToStorage = true) {
    this.applyTheme(isDark);
    
    if (saveToStorage) {
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    }
  }

  toggleTheme() {
    const newMode = !this.darkMode.value;
    this.setDarkMode(newMode, true);
  }

  resetToSystemTheme() {
    localStorage.removeItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    this.applyTheme(systemPrefersDark);
  }

  get isDarkMode(): boolean {
    return this.darkMode.value;
  }

  // Switch butonu için başlangıç durumu
  getSwitchInitialState(): boolean {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      return savedTheme === 'dark';
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  }

  getCurrentThemeMode(): 'system' | 'light' | 'dark' {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark') return 'dark';
    if (saved === 'light') return 'light';
    return 'system';
  }
}