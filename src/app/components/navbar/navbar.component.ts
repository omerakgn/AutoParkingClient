import { Component, OnInit, OnDestroy, ElementRef, ViewChild } from '@angular/core';
import { AuthService } from '../../services/auth.service';
import { Router, NavigationEnd } from '@angular/router';
import { ThemeService } from '../../services/theme.service';
import { Subscription } from 'rxjs';
import { filter } from 'rxjs/operators';

@Component({
  selector: 'app-navbar',
  standalone: false,
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css',
})
export class NavbarComponent implements OnInit, OnDestroy {
  @ViewChild('navbarCollapse', { static: false }) navbarCollapse!: ElementRef;
  
  isDark = false;
  private themeSubscription: Subscription = new Subscription();
  private routerSubscription: Subscription = new Subscription();

  constructor(
    public authService: AuthService,
    private router: Router,
    public themeService: ThemeService
  ) {
    // Router navigation olaylarını dinle - sayfa değiştiğinde collapse'i kapat
    this.routerSubscription = this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.closeNavbarCollapse();
      });
  }

  ngOnInit() {
    // Switch butonunun başlangıç durumunu sistem temasına göre ayarla
    this.isDark = this.themeService.getSwitchInitialState();
  }

  ngOnDestroy() {
    // Subscription'ları temizle
    if (this.themeSubscription) {
      this.themeSubscription.unsubscribe();
    }
    if (this.routerSubscription) {
      this.routerSubscription.unsubscribe();
    }
  }

  onThemeToggle() {
    // Switch toggle edildiğinde temayı değiştir
    this.themeService.setDarkMode(this.isDark, true);
  }

  signOut() {
    this.authService.removeToken();
    this.router.navigate(['']);
    this.closeNavbarCollapse(); // Çıkış yaptıktan sonra da kapat
  }

  // Navbar collapse'i kapat
  closeNavbarCollapse() {
    if (this.navbarCollapse) {
      const collapseElement = this.navbarCollapse.nativeElement;
      
      // Bootstrap collapse'i kapat
      if (collapseElement.classList.contains('show')) {
        // Bootstrap 5 için
        const bsCollapse = new (window as any).bootstrap.Collapse(collapseElement, {
          toggle: false
        });
        bsCollapse.hide();
      }
    }
  }

  // Navbar link'lerine tıklandığında manuel olarak kapat
  onNavLinkClick() {
    this.closeNavbarCollapse();
  }
}